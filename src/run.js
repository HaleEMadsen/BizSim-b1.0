// One playthrough: 20 quarters of three months. This file decides what lands on the player's
// desk and when, what becomes of it, who hears about it, and when a quarter is over. It knows
// nothing about the screen. Everything in `state` is plain data, so saving is copying it.
//
// A month goes: news and assignments arrive, the player works through them at their own pace,
// perhaps a surprise with a clock on it, and then they call it a month. Every third month
// ends in a meeting and the CEO's note. The company's results never depend on any of it.
{
  const HEADS = { cfo: "Chief Financial Officer", coo: "Chief Operating Officer", sales: "VP of Sales & Marketing", hr: "VP of People & Legal" };
  const TALK = { model: "claude-haiku-5-5", modelTier: "quick", effort: "low", cache: false };
  const THINK = { model: "claude-sonnet-5-6", modelTier: "default", effort: "low", cache: false };
  const settle = (value, x) => (typeof value === "function" ? value(x) : value);
  const clip = (value, most) => (typeof value === "string" ? value.replace(/\s+/g, " ").trim().slice(0, most) : "");
  /** Pull the JSON out of whatever Claude said. */
  const read = (text) => JSON.parse(text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1));

  /**
   * `ask()` returns Claude or null. `seen` lists general assignments from earlier runs, which
   * come up again only when little else is left. `saved` is an earlier state. `track` is "cfo"
   * for an apprentice in Finance (see finance.js), and nothing for the CEO's. `pace` is how
   * long a game they want: see pace.js.
   */
  function createRun({ seed, crew, company, ask = () => null, seen: known = [], saved = null, track = null, pace: wanted = null }) {
    const money = (saved?.track ?? track) === "cfo";
    const { ledger, state: books } = { ledger: company.ledger(), state: company.state };
    const pace = paceOf(saved ? saved.pace : wanted);
    ledger.months = pace.months;
    // What earlier games used is settled when this one begins, and not each time it's opened.
    const seen = saved?.seen ?? known;
    const roll = (word) => createDice(createRandom(seedFrom(seed, word)));
    // A short game is there to show what the game is like, so each thing has a quarter that it's sure to come in.
    const show = (() => {
      const table = roll("show").pick([3, 4]);
      const [stir, stage] = roll("show-rest").shuffle([2, 3, 4].filter((q) => q !== table));
      return { table, stir, stage };
    })();
    const { people } = crew;
    const person = (id) => people[id] ?? directors.find((q) => q.id === id) ?? hard.find(id) ?? (id === ANALYST ? analyst.me() : null) ?? parley.find(id) ?? outside.find(id);
    const headOf = (dept) => people.find((p) => p.job.title === HEADS[dept]);
    // Whoever the player works for, and learns from: the CEO, or the head of Finance.
    const styles = money ? CFO_STYLES : undefined;
    const ceo = createCeo(roll("ceo"), saved?.turnover?.style ?? null, styles);
    ceo.job = money ? "CFO" : "CEO";
    const boss = money ? headOf("cfo") : people.find((p) => p.job.rank === 4);
    ceo.settle(boss, !saved);
    const directors = createBoard(roll("board"), people.length, new Set(people.flatMap((p) => [p.first, p.last])));

    const ANALYST = people.length + directors.length + 3; // after the directors, two customers and a supplier

    const state = saved ?? {
      version: 1, seed, history: ledger.history, month: 0, phase: "work", work: {}, order: [], used: [], asked: [], mail: [], nextMail: 1,
      terms: [], surprise: null, surprises: [], usedSurprises: [], twists: {}, left: [], tips: {}, knowledge: null, career: null, meetings: [], prefs: {}, wishes: [], played: 0,
    };
    state.pace = pace.id;
    state.seen = seen;
    state.firm ??= firmName(seed); // games from before it had a name get one too
    books.firm = state.firm;
    if (money) state.track = "cfo";
    const live = createDice(Math.random); // for what needn't be repeatable
    // Whoever has come since the start is remembered as they were, not rolled again.
    for (const { id, now } of state.left) Object.assign(crew.replace(person(id), createRandom(id)), { heavy: false }, structuredClone(now));
    const plainly = (now) => Nature.beneath(boss, now);
    ceo.voice += plainly(ceo.traits);
    const lore = createKnowledge({ crew, dice: live, saved: state.knowledge, spare: boss });
    state.knowledge = lore.state;
    const knowhow = createKnowhow({ crew, company, state: () => state, seed, papers: () => papers() });
    const career = createCareer(ceo, state.career, money ? CFO_LADDER : undefined);
    state.career = career.state;
    const journal = createJournal((state.journal ??= {}), () => state.month);
    const buzz = createBuzz((state.buzz ??= {}), () => state.month);
    const pacing = createPacing((state.pacing ??= {}), roll);
    // The worst thing that can happen, if it's going to. It's in the books before anybody opens them.
    const disaster = createDisaster((state.disaster ??= {}), {
      ledger, roll, boss, crew, career, buzz, headOf, money, month: () => state.month, firm: () => state.firm, holder: (title) => holder(title), post: (item) => post(item), learnTerms: (list) => learnTerms(list),
    });
    const turnover = createTurnover((state.turnover ??= {}), {
      crew, boss, ceo, roll, pacing, buzz, lore, career, ledger, money, styles, left: () => state.left, month: () => state.month, firm: () => state.firm, post: (item) => post(item), shut: disaster.shut,
      voiced: () => (ceo.voice += plainly(ceo.traits)), newBoss: (m) => blindspot.renew?.(m),
    });
    const happenings = createHappenings((state.happenings ??= {}), {
      roll, crew, boss, buzz, ledger, pacing, seen, person, journal, month: () => state.month, firm: () => state.firm, holder: (title) => holder(title), post: (item) => post(item), shut: disaster.shut,
    });
    state.helped ??= [];
    /** What the player asked Quill, which says something about how they work. */
    function askedQuill(text) {
      state.helped.push({ m: state.month, text: text.slice(0, 160) });
      if (state.helped.length > 15) state.helped.shift();
    }

    const quarter = () => ledger.quarterOf(Math.max(1, state.month));
    const last = () => state.month >= ledger.months;
    const hard = createHard({ state, crew, boss, firstId: people.length + directors.length, roll, live, ask, ceo, career, lore, journal, buzz, pacing, holder: (title) => holder(title), ledger, post: (item) => post(item), quarter, situation: () => situation(), learnTerms: (list) => learnTerms(list), seen });
    /** What the features that make drama borrow from the run. */
    const lent = {
      pace, ledger, crew, boss, pacing, roll, seen, buzz, journal, career, ceo, person, headOf, ask, judge, quarter, situation: () => situation(), holder: (title) => holder(title), post: (item) => post(item),
      reign: () => turnover.latest(), // who had the boss's chair before, and since when it's somebody else's
      learnTerms: (list) => learnTerms(list), month: () => state.month, take: (to) => take(to), blindSpot: () => state.blindspot?.id ?? null,
      file: (note) => trail.add(note), mailOf: (sign) => state.mail.find((item) => item.sign === sign)?.text.split("\n")[0] ?? "",
    };
    const crises = createCrises((state.crises ??= {}), lent);
    const sidelined = createSidelined((state.sidelined ??= {}), lent);
    const reading = createReading((state.reading ??= {}), lent);
    // What people are up to while the player's looking elsewhere, and what comes of what's done.
    const quiet = { ...lent, lore, light: money, mail: () => state.mail, open: () => clear(), task: (key) => task(key), work: (key) => state.work[key] ?? null, urgent: () => Boolean(state.surprise), phase: () => state.phase, directors };
    const ambitions = createAmbitions((state.ambitions ??= {}), quiet);
    const aftermath = createAftermath((state.aftermath ??= {}), quiet);
    const inbox = createInbox((state.inbox ??= {}), quiet);
    const exit = createExit((state.exit ??= {}), { ...quiet, ambitions, aftermath });
    const dealings = createDealings((state.dealings ??= {}), quiet);
    const podium = createPodium((state.podium ??= {}), { ...lent, money, stage: show.stage, terms: () => state.terms });
    const own = createOwnWords({ ask, boss, career, situation: () => situation() });
    const followup = createFollowup({ ask, crew, boss, career, person, live, situation: () => situation() });
    // Everyday friction: see each of these.
    const intent = createIntent((state.intent ??= {}), { ...quiet, live, finish: (work, words) => explain(work, words) });
    const waiting = createWaiting((state.owing ??= {}), quiet);
    const interruptions = createInterruptions((state.seconds ??= {}), { ...quiet, people, live, topics: (p) => topics(p), hear: (...x) => hear(...x) });
    const clashes = createClashes((state.clashes ??= {}), { ...quiet, busy: (m) => disaster.shut(m) || happenings.asks(m) || Boolean(finance?.booked(m)) || outside.state.list?.some((x) => x.m === m) || state.surprises.some((s) => s.m === m && !s.done) });
    const lapses = createLapses((state.lapses ??= {}), quiet);
    const tokens = createTokens((state.tokens ??= {}), quiet);
    const offices = createOffices((state.offices ??= {}), { holder: (room) => (room === "executive" ? people.find((p) => p.job.rank === 4) : headOf(room)), month: () => state.month });
    const earlier = Boolean(saved && !saved.apps); // a game from before the computer filled up by degrees
    // For somebody new: the manners people put on, and a computer that fills up by degrees.
    const guise = globalThis.createWelcome?.({ people, haste: pace.haste, left: () => state.left, month: () => state.month }) ?? null;
    const apps = globalThis.createApps?.((state.apps ??= {}), { run: () => ({ state, open, finished, task, trouble, podium, finance, whole: () => self }), post: (item) => post(item), holder: (title) => holder(title), month: () => state.month, old: earlier, atOnce: !pace.yearly }) ?? null;
    const occasions = createOccasions((state.occasions ??= {}), { ledger, roll, seed, month: () => state.month, shut: disaster.shut });
    // How many there can be is settled for each career, so that nobody can count on another.
    pacing.offer("crisis", { share: 3, most: roll("crises").pick([2, 3, 3, 4]), from: 3 });
    pacing.offer("sidelining", { share: 2, most: roll("sidelinings").pick([1, 2, 2]), from: 5, to: 17 });
    const analyst = createAnalyst({ money, state, id: ANALYST, boss, career, crew, roll, live, ask, post: (item) => post(item), quarter, task: (key) => task(key) });
    const blindspot = createBlindspot({ state: (state.blindspot ??= {}), ceo, boss, crew, lore, career, buzz, headOf, roll, post: (item) => post(item), now: () => state.month, quarter, busy: (m) => pacing.busy(m) });
    // A weakness that takes a whole career to see belongs to the CEO's own apprentice.
    if (money) Object.assign(blindspot, { voice: () => ceo.voice, cold: () => false, overheard: () => null, mayAsk: () => false, reveal: () => null, renew: () => {} });
    const chairing = createChairing({ money, state, crew, boss, roll, ask, career, lore, journal, buzz, pacing, holder: (title) => holder(title), headOf, post: (item) => post(item), quarter, learnTerms: (list) => learnTerms(list), seen });
    const worked = () => finished().map((w) => (w.kind === "surprise" ? w : { ...w, askable: Object.keys(task(w.key)?.views ?? {}).length > 0 }));
    const lessons = createLessons({ state: (state.lessons ??= {}), career, boss, ask, voice: blindspot.voice, journal, work: worked });
    const sitdown = createSitdown({ state, ceo, boss, crew, career, roll, ask, voice: blindspot.voice, cold: blindspot.cold, situation: () => situation(), post: (item) => post(item) });
    const recall = createRecall({ state: (state.recall ??= {}), history: ledger.history, tasks: (work) => source(work) });
    const trail = createTrail({ state, crew, career, quarter });
    const trouble = createTrouble({ state, crew, boss, roll, live, ask, ceo, career, journal, buzz, pacing, trail, ledger, post: (item) => post(item), give: (...x) => give(...x), quarter, situation: () => situation(), learnTerms: (list) => learnTerms(list), holder: (title) => holder(title) });
    const stories = disaster.rewrite(STORIES[ledger.history]);
    const finance = money ? createFinance({ state: (state.finance ??= {}), roll, seen, pace, table: show.table, give: (...x) => give(...x), boss, ceo, crew, career, ask, holder: (title) => holder(title), headOf, person, ledger, papers: (...x) => papers(...x), quarter, situation: () => situation(), learnTerms: (list) => learnTerms(list), live, open: () => open(), overdue: (n) => recall.due(n), voice: blindspot.voice, caseFor: (n) => caseFor(FINANCE_WORK, n), presenting: (n) => podium.inQuarter(n), chairing: (n) => chairing.list.at(-1)?.n === n, talks: (...x) => parley.set(...x) }) : null;

    // Life besides the work: see each of these. Nothing at work depends on the wallet.
    const wallet = globalThis.createWallet?.((state.wallet ??= {}), { ledger, career, levels: money ? CFO_LADDER.levels : LEVELS, roll, month: () => Math.max(1, state.month) }) ?? null;
    const almanac = createAlmanac({ state, seed, ledger, people, career, open: () => open() });
    const routines = createRoutines({ state: (state.routines ??= {}), seed, people, roll, troubled: () => (lore.state.plots ?? []).filter((x) => !x.over).flatMap((x) => Object.values(x.cast ?? {})).map((who) => who?.id ?? who).filter(Number.isInteger) });
    const smalltalk = createSmallTalk({ state: (state.smalltalk ??= {}), seed, people, now: () => Math.max(1, state.month), quarter, news: (p) => lately(p) });
    /** What has happened to the player that somebody would know of and might ask about. */
    function lately(p) {
      const list = [];
      const raise = career.state.promotions.at(-1);
      if (raise) list.push({ key: `raise-${raise.n}`, m: raise.n * 3 + 1, text: `They've been made ${raise.title}.`, ask: "And how's the new title? Heavier than it looks, I expect." });
      const met = state.meetings.at(-1);
      if (met && p.job.rank > 2) list.push({ key: `met-${met.n}`, m: met.n * 3 + 1, text: `They were asked something in front of everybody in the ${met.title.toLowerCase()}, and it went ${met.score >= 70 ? "well" : met.score >= 45 ? "passably" : "badly"}.`, ask: met.score >= 70 ? "You did well in that meeting. Were you nervous?" : "That was a rough question they gave you in the meeting. All right?" });
      // Only those whose business it was hear how a piece of work turned out.
      const done = all().findLast((w) => w.status === "done" && w.critical > 1 && w.notes?.some((note) => note.who === p.id && note.name === p.name));
      if (done) list.push({ key: done.key, m: done.done ?? done.given, text: `They asked you about "${done.title}" while they were working on it, and it's been handed in since.`, ask: `What came of "${done.title}", in the end? I never heard.` });
      return list;
    }
    /** What was said, word for word, for the player to read again. Claude never sees these. */
    function wrote(p, log) {
      (state.talks ??= []).push({ m: state.month, id: p.id, name: p.name, log: log.slice(-24).map(([by, text]) => [by, String(text).slice(0, 500)]) });
      interruptions.visited(p);
      if (state.talks.length > 60) state.talks.splice(0, state.talks.length - 60);
    }

    /**
     * A mark is final: see whether it was an old lesson, and remember it if it's a new one.
     * Work that may be handed in again waits until it can't be.
     */
    function learn(work, score, n = quarter()) {
      return ["parley", "board", "twist"].includes(work.kind) ? null : recall.note(work, score, n);
    }

    // ---- post

    function post({ from = null, subject, text, kind = "note", task = null, paper = null, hard: sitting = null, trouble: about = null, chair = null, light = kind === "news" || kind === "report", ...more }) {
      // Colleagues each write in their own hand. The boss has a style already: see ceo.js.
      const sender = from !== null && from !== boss.id ? people[from] : null;
      if (sender) text = Nature.mail(sender, text, roll(`hand-${state.nextMail}`), { grave: !light });
      const item = { ...more, ...(from === null ? {} : { by: person(from)?.name }), hard: sitting, trouble: about, chair, id: state.nextMail++, m: state.month, from, subject, text, kind, task, paper, read: false };
      state.mail.push(item);
      // When there's too much, what nobody needs goes first, and then the oldest.
      if (state.mail.length > 220) {
        const spare = state.mail.findIndex((x) => x.folder === "bin" || (["noise", "chatter"].includes(x.kind) && !x.star));
        state.mail.splice(Math.max(0, spare), 1);
      }
      return item;
    }

    // Figures that people are fond of, and what's wrong with them.
    const numbers = createNumbers({ state: (state.numbers ??= {}), roll, crew, boss, career, holder: (title) => holder(title), headOf, finance: Boolean(finance), now: () => state.month, quarter, learnTerms: (list) => learnTerms(list) });

    // ---- papers

    const named = (title) => people.find((p) => p.job.title === title)?.name;
    /** Everybody whose name turns up in a workbook or a report, as things stand. */
    const who = () => ({
      ...Object.fromEntries(Object.entries({ analyst: "Financial Planning Analyst", controller: "Controller", hr: "HR Lead", counsel: "Legal Counsel", engineering: "Engineering Lead", product: "Product Manager", success: "Customer Success Lead", manager: "Sales Manager", marketing: "Marketing Lead" }).map(([key, title]) => [key, named(title)])),
      cfo: headOf("cfo").name, coo: headOf("coo").name, sales: headOf("sales").name, hrHead: headOf("hr").name,
      reps: people.filter((p) => p.job.title === "Account Executive").map((p) => p.name),
      marks: Object.fromEntries(Object.keys(HEADS).map((dept) => [dept, Nature.marks(headOf(dept))])),
    });
    const drawers = new Map();
    /** The company's papers as of a month: by default, now, with whatever the books now show. */
    function papers(month = Math.max(1, state.month), closed = company.state.closed) {
      const key = `${closed}/${month}`;
      if (!drawers.has(key)) drawers.set(key, createPapers({ ledger, seed, closed, month }));
      return drawers.get(key);
    }
    /** What a head of department wrote once quarter `n` had closed, by whoever was here then. */
    function reportOf(n, dept) {
      return writeReport(dept, { papers: papers(n * 3 + 1, n), who: state.scribes?.[n] ?? who(), story: stories[n - 1], left: state.left.filter((x) => !x.rose) });
    }
    /** A quarter has closed, and people write about it. */
    function sendReports(n) {
      (state.scribes ??= {})[n] = who();
      for (const dept of reportWriters(n)) {
        const page = reportOf(n, dept);
        post({ from: headOf(dept).id, subject: page.title, kind: "report", paper: `report:${n}:${dept}`, text: `${page.subject.charAt(0).toUpperCase()}${page.subject.slice(1)}, attached. It's also under Files.` });
      }
    }

    // ---- assignments

    /** What an assignment is made of, by where it came from. */
    function source({ kind, id }) {
      if (kind === "parley") return caseOf(id);
      if (kind === "story") return stories[id];
      if (kind === "twist") return state.twists[id];
      if (kind === "board") return boardTask(id);
      if (kind === "trouble") return trouble.source(id);
      if (kind === "fin") return FINANCE_WORK.find((t) => t.id === id);
      if (kind === "surprise") return SURPRISES.find((s) => s.id === id);
      return LIBRARY.find((t) => t.id === id);
    }

    /** Getting the CEO ready for the board, a month before it meets. `year` is which time. */
    function boardTask(year) {
      return {
        title: "What will they ask me?", area: "communication", size: 2, critical: 2, teach: ["Board of directors", "Corporate governance", "Audience analysis"], looks: BOARD_LOOKS, board: state.board[year],
        brief: "The board meets at the end of next month. Three directors, one long table, and each of them comes with a question designed to ruin my lunch. Below are six that they might ask. They'll ask three.\n\nPick the three that you'd put your money on, and write what I should say. In my voice, please: I'll be saying it aloud. If you guess right, I'll use your words. If you guess wrong, I'll have to use mine.",
        write: "Three answers for the CEO to say aloud to a hostile board. Judge them as speech: is each one straight, specific, short enough to say, and does it admit what's weak before a director does? Fewer than three answers is an unfinished job.",
        ceo: "A nasty question is nearly always a fair question asked rudely. Answer it in the first sentence, give one figure, admit what's weak, and say what we're doing about it. Then stop. Every extra sentence sounds like fear. As for guessing which ones they'll ask: look for our ugliest number, and assume that they've found it too.",
        views: { cfo: "They always go for the number we'd rather not mention. So start there.", hr: "One of them asks about people every year. It's the one who used to run something." },
      };
    }

    /** What library/asks.js says about an assignment: what to write about, and what to build. */
    const wantedOf = ({ kind, id }) => (["lib", "fin", "story"].includes(kind) && globalThis.ASKS?.[kind === "story" ? `${ledger.history}:${id}` : id]) || {};

    /** The primer on what a piece of work is about, with its lesson in this company's terms, and whether they've shown that they know the subject. */
    function primer(key) {
      const work = state.work[key];
      const of = (w) => (["lib", "fin", "story"].includes(w.kind) ? primerFor(w.kind === "story" ? null : w.id, conceptsOf(w, ledger.history, source(w))[0]) : null);
      const found = of(work);
      if (!found) return null;
      const lesson = globalThis.PRIMER_LESSONS?.[found.id];
      const { c, n } = task(key).x;
      return { ...found, how: lesson?.how ?? [], here: lesson?.here({ firm: state.firm, c, n, $: dollars, pct: percent }) ?? "", mastered: Object.values(state.work).some((w) => w !== work && w.status === "done" && !sealed(w.key) && (w.result?.plain ?? w.result?.raw ?? w.result?.score ?? 0) >= 75 && of(w) === found) };
    }

    /** The assignment as the player sees it, with this run's figures filled in. */
    const resolved = new Map();
    function task(key) {
      if (resolved.has(key)) return resolved.get(key);
      const work = state.work[key];
      if (!work) return null;
      if (work.kind === "parley") {
        resolved.set(key, parley.task(work));
        return resolved.get(key);
      }
      const from = source(work);
      const c = ledger.facts(work.given);
      const x = {
        c, q: (n) => ledger.quarter(n), $: dollars, pct: percent,
        n: { ceo: boss.name, ...Object.fromEntries(Object.keys(HEADS).map((dept) => [dept, headOf(dept).name])) },
        v: {},
        get papers() { return papers(work.given, c.n - 1); },
      };
      if (from.book) x.v = FINBOOKS[from.book].roll(roll(`roll-${key}`), c, x.papers);
      else if (from.roll) x.v = from.roll(roll(`roll-${key}`), c);
      const d = roll(`order-${key}`);
      const whole = {
        ...from, key, x, brief: settle(from.brief, x), table: settle(from.table, x) ?? null, ceo: settle(from.ceo, x), papers: settle(from.papers, x) ?? null, ...(from.spot ? { spot: { ...from.spot, rows: settle(from.spot.rows, x) } } : {}),
        ...Object.fromEntries(["hint", "master"].filter((part) => from[part]).map((part) => [part, settle(from[part], x)])),
        ...wantedOf(work),
        ...(from.book ? { check: FINBOOKS[from.book].check } : {}),
        clues: from.clues?.map(([title, text]) => [title, settle(text, x)]) ?? null, hunch: hunchFor(work, ledger.history),
        board: from.board?.map((id) => ({ id, text: settle(BOARD.find((q) => q.id === id).ask, c) })) ?? null,
        // Shuffled, so the best answer isn't always the first one.
        choices: from.pick ? d.shuffle(from.pick.map((_, n) => n)) : null,
        pile: from.rank ? d.shuffle(from.rank.items) : null,
      };
      // Whoever marks a summary has to have read what it sums up.
      if (from.reads) whole.source = whole.papers.map((name) => name.split(":")).map(([, n, dept]) => documentText(reportOf(Number(n), dept))).join("\n\n");
      resolved.set(key, whole);
      return whole;
    }

    function give(ref, month, extra = {}) {
      const key = `${ref.kind}-${ref.id}`;
      const from = source(ref);
      const size = from.size ?? 2;
      state.work[key] = { ...ref, key, given: month, due: month, size, area: from.area, title: from.title, critical: from.critical ?? (ref.kind === "story" ? 2 : 1), status: "later", notes: [], answer: null, result: null, extended: false, questions: [], ...extra };
      state.order.push(key);
      if (ref.kind === "lib") state.used.push(ref.id);
      if (ref.kind === "fin") state.used.push(`fin:${ref.id}`);
      return state.work[key];
    }

    /** Whether quarter `n` puts its own big decision to the player. A shorter game leaves some out, and first those they've had before. */
    function tells(n) {
      if (pace.id === "long") return true;
      const met = (k) => seen.includes(`story:${ledger.history}:${k - 1}`);
      const d = roll("stories");
      if (pace.yearly) return !met(n) || !roll(`story-${n}`).chance(0.6);
      const order = d.shuffle([1, 2, 3, 4]);
      return [...order.filter((k) => !met(k)), ...order.filter(met)].slice(0, pace.stories).includes(n);
    }

    /** The case that falls in quarter `n`, if one does. Its quarter is drawn once, from those it may come in. */
    function caseFor(list, n) {
      const t = list.find((item) => item.year && n >= item.q[0] && n <= item.q[1]);
      if (t && pace.id !== "long" && seen.includes(finance ? `fin:${t.id}` : t.id)) return null; // a shorter game has others to choose from
      return t && roll(`case-${t.id}`).int(...t.q) === n && !state.work[`${finance ? "fin" : "lib"}-${t.id}`] ? t : null;
    }

    /** Choose the coming quarter's work, to suit how the company is doing. */
    function plan(n) {
      if (finance) {
        if (pace.chair) chairing.plan(n);
        return finance.plan(n);
      }
      const d = roll(`plan-${n}`);
      const first = (n - 1) * 3 + 1;
      const story = stories[n - 1];
      const told = tells(n);
      if (told) give({ kind: "story", id: n - 1 }, first + story.place - 1);
      // In a short game one quarter has something going on in it, and another has terms to agree.
      const [stir, table] = pace.yearly ? [n, n] : [show.stir, show.table];
      if (n === stir) pacing.deal(n, pace.yearly ? 0 : 1);
      if (n !== table) for (const e of pacing.inQuarter(n)) if (e.kind === "negotiation") pacing.drop("negotiation", e.m);
      const recent = state.order.map((key) => state.work[key]).filter((w) => ledger.quarterOf(w.given) >= n - 2);
      const areas = {};
      for (const { area } of recent) areas[area] = (areas[area] || 0) + 1;
      hard.plan(n);
      if (pace.chair) chairing.plan(n);
      // A quarter with something heavy in it has one ordinary thing less.
      const less = pace.id === "long" ? (n === 1 ? 1 : 0) + (n % 4 ? 0 : 1) : 0;
      const planned = d.pick(pace.tempo) + (pace.yearly ? (told ? 0 : 1) : told ? -1 : 0) - less - pacing.inQuarter(n).length - (chairing.list.at(-1)?.n === n ? 1 : 0) - (podium.inQuarter(n) ? 1 : 0);
      const wanted = pace.id === "long" ? planned : Math.max(1, planned);
      const load = [0, 0, 0];
      let disputed = false;
      if (told) load[story.place - 1] += 2;
      // A negotiation takes the place of something else.
      const talks = n === table ? parley.plan(n, load) : null;
      let owed = 1; // old lessons to bring back: see recall.js
      if (talks !== null) load[talks] += 2;
      // Once a year there's a case, in place of something else: see library/cases.js.
      const given = pace.yearly ? caseFor(LIBRARY, n) : null;
      if (given) {
        const place = load.indexOf(Math.min(...load));
        load[place] += given.size;
        areas[given.area] = (areas[given.area] || 0) + 1;
        const work = give({ kind: "lib", id: given.id }, first + place);
        if (place < 2) work.due++;
      }
      for (let k = (talks === null ? 0 : 1) + (given ? 1 : 0); k < wanted; k++) {
        // The first month is for finding your feet.
        const place = load.indexOf(Math.min(...load));
        const c = ledger.facts(first + place);
        const open = LIBRARY.filter((t) => {
          const [from, to] = t.q || [1, 20];
          return !t.year && (!pace.sizes || pace.sizes.includes(t.size ?? 2)) && n >= from && n <= to && !state.used.includes(t.id) && (t.lvl ?? 0) <= career.state.level;
        });
        const weigh = (t) => {
          const fit = t.fit ? t.fit(c) : 1;
          if (t.dispute && disputed) return 0; // one quarrel over figures a quarter
          return fit <= 0 ? 0 : fit * freshness(seen, t.id) * (t.lvl ? 2.2 : 1) * 0.55 ** (areas[t.area] || 0);
        };
        const old = owed > 0 ? recall.choose(n, open, weigh, d) : null;
        if (old) owed--;
        const choice = old?.task ?? d.weighted(open, weigh);
        if (!choice) break;
        disputed ||= Boolean(choice.dispute);
        areas[choice.area] = (areas[choice.area] || 0) + 1;
        const size = choice.size ?? 2;
        load[place] += size;
        // Bigger things may run into the next month, though never past the quarter's end.
        const work = give({ kind: "lib", id: choice.id }, first + place);
        if (size > 1 && place < 2 && (choice.critical ?? 1) < 3 && d.chance(0.4)) work.due++;
      }
      if (n % 4 === 0 && pace.yearly) {
        (state.board ??= {})[n / 4] = boardQuestions(ledger.facts(n * 3 - 1), roll(`board-${n}`));
        give({ kind: "board", id: n / 4 }, n * 3 - 1, { due: n * 3 });
      }
      const roughly = d.random();
      const count = !pace.yearly && roughly < 0.4 ? 0 : !pace.yearly ? 1 : roughly < 0.12 ? 0 : roughly < 0.82 ? 1 : 2;
      // Never in a month that has a drama of its own: see pacing.js.
      const months = d.shuffle([0, 1, 2]).slice(0, count).filter((place) => (n > 1 || place > 0) && !pacing.busy(first + place));
      for (const place of months) {
        const c = ledger.facts(first + place);
        const free = SURPRISES.filter((s) => !state.usedSurprises.includes(s.id) && n >= (s.q?.[0] ?? 1) && n <= (s.q?.[1] ?? 20));
        const s = d.weighted(free, (t) => (t.fit ? t.fit(c) : 1) * freshness(seen, `!${t.id}`));
        if (!s) continue;
        state.usedSurprises.push(s.id);
        state.surprises.push({ id: s.id, m: first + place, after: d.int(35, 210), done: false });
      }
    }

    /** Something meant for the player goes to somebody else, before they've seen it. Returns its title. */
    function take(to) {
      const work = all().find((w) => w.status === "later" && w.kind === "lib" && w.critical < 3);
      if (!work) return null;
      Object.assign(work, { status: "moved", to: to.name });
      return work.title;
    }

    const all = () => state.order.map((key) => state.work[key]);
    const open = () => all().filter((w) => w.status === "open");
    /** What's open, and has been explained well enough for anybody to have a view on it. */
    const clear = () => open().filter((w) => !intent.isVague(w.key));
    const finished = () => all().filter((w) => ["done", "skipped"].includes(w.status));

    function learnTerms(list) {
      const fresh = list.filter((term) => GLOSSARY[term] && !state.terms.includes(term));
      state.terms.push(...fresh);
      return fresh;
    }

    // ---- the calendar

    const eventsIn = (m) => WORLD_EVENTS.filter((e) => e.date === ledger.keyOf(m));

    /** Someone packs up, and somebody else has the desk. */
    function depart(id, why) {
      const gone = person(id);
      const name = gone.name;
      const note = { id, n: state.month, name, title: gone.job.title, why };
      turnover.forget(id);
      const next = turnover.succeed(gone, why);
      const stranger = (p) => crew.replace(p, createRandom(seedFrom(seed, `hire-${state.month}-${p.id}`)));
      const wrote = (p, words) => {
        for (const other of state.left) if (other.id === p.id) other.now = {};
        state.left.push({ ...words, now: turnover.traitsOf(p) });
      };
      lore.vacate(gone);
      if (next.how === "promoted") return moveUp(gone, note, next.next, { stranger, wrote });
      stranger(gone);
      wrote(gone, note);
      if (next.how === "empty") {
        turnover.leaveEmpty(gone, next.months);
        turnover.note(`${name} left. Nobody is ${gone.job.title} for now.`);
        lore.add({ m: state.month, text: `${name} has left, and nobody has been found for the job yet. The desk is empty.`, knowers: lore.whoIs(`team:${gone.job.team}`).filter((p) => p !== gone) });
        buzz.stir({ key: `left-${state.month}-${id}`, text: `${name}, the ${note.title}, has left, and there's nobody for the job yet. The others are doing it between them, and they mention it.`, heat: 1, about: [id] });
        return { ...note, successor: gone.name, vacant: true, words: `${name} (${note.title}) has left. Nobody has been found yet, so the desk stands empty.` };
      }
      turnover.note(`${name} left. ${gone.name} is ${gone.job.title} now.`);
      const day = lore.whoIs(gone.job.team ? `team:${gone.job.team}` : "heads").filter((p) => p !== gone);
      lore.add({ m: state.month, text: `${name} has left. ${gone.name} has taken over as ${gone.job.title}.`, knowers: day, about: [gone.id] });
      buzz.stir({ key: `left-${state.month}-${id}`, text: `${name}, the ${note.title}, has left${why === "plot" ? ", and not quietly" : ""}. ${gone.name} has the job now.`, heat: gone.job.rank > 2 ? 3 : gone.job.rank > 1 || why === "plot" ? 2 : 1, about: [id] });
      return { ...note, successor: gone.name };
    }

    /** Somebody packs up, and one of their own team has the job now. Whoever had that one's desk is new. */
    function moveUp(gone, note, riser, { stranger, wrote }) {
      const { name } = note;
      const from = riser.job.title;
      lore.follow(riser, gone);
      crew.promote(riser, gone);
      wrote(gone, { ...note, up: true });
      lore.vacate(riser);
      stranger(riser);
      crew.keepNames();
      wrote(riser, { id: riser.id, n: state.month, name: gone.name, title: from, why: "promoted", rose: true });
      const team = lore.whoIs(`team:${gone.job.team}`);
      lore.add({ m: state.month, text: `${name} has left. ${gone.name}, who was ${from}, has been given the job.`, knowers: team });
      buzz.stir({ key: `left-${state.month}-${gone.id}`, text: `${name}, the ${note.title}, has left, and ${gone.name} has been promoted into the job. ${gone.traits.competence < 48 && charm(gone) > 0.3 ? "Some people say that it wasn't the work that did it." : gone.traits.competence > 60 ? "For once, everybody thinks that it's right." : "Not everybody who wanted it was asked."}`, heat: 2, about: [gone.id] });
      turnover.note(`${name} left. ${gone.name} moved up from ${from} to ${gone.job.title}.`);
      return { ...note, successor: gone.name, rose: from, words: `${name} (${note.title}) has left. ${gone.name} moves up from ${from}, and ${riser.name} is new at the old desk.` };
    }

    /** A new month: post, work, gossip and the odd departure. Returns what changed. */
    function openMonth() {
      state.month++;
      const m = state.month;
      const n = quarter();
      company.showMonth(m);
      const starts = ledger.placeOf(m) === 1;
      if (starts) plan(n);
      if (starts && n > 1) sendReports(n - 1);
      const d = roll(`month-${m}`);
      const story = stories[n - 1];
      if (starts || ledger.placeOf(m) === story.place) lore.forget(m);
      lore.routine(ledger, m, ledger.placeOf(m) === story.place ? story.title : null);
      for (let k = 0; k < 2; k++) lore.spread();
      trail.open(m);
      routines.month(m);
      const started = turnover.arrivals(m);
      for (const { p } of started) Object.assign(state.left.findLast((x) => x.id === p.id) ?? {}, { came: m });
      const departures = turnover.month(m, depart);
      disaster.month(m);
      departures.push(...hard.departures().map((id) => depart(id, "let go")));
      for (const id of sidelined.endings(m)) departures.push(depart(id, "managed out"));
      if (!finance) {
        crises.plan(m);
        sidelined.plan(m);
        sidelined.month(m, n, starts);
        reading.month(m);
      }
      for (const id of trouble.leaving()) departures.push(depart(id, "left"));
      for (const event of lore.plots(m, n)) {
        if (event.open) buzz.stir({ ...event.open, heat: 2 });
        if (event.mail) post({ ...event.mail, kind: "news" });
        if (event.leaves !== undefined) departures.push(depart(event.leaves, "plot"));
      }
      departures.push(...parley.newMonth(m, depart));
      for (const id of ambitions.month(m)) departures.push(depart(id, "plot"));
      // Ordinary comings and goings, at the rate the company loses people.
      const leaving = (ledger.month(m).turnover / 100 / 12) * people.length * 0.55;
      const ordinary = people.filter((p) => p.job.rank < 3 && p.job.dept !== "lobby" && !(finance && p.job.dept === "cfo" && p.job.rank === 2) && !p.vacant);
      if (m > 1 && d.chance(Math.min(0.75, leaving))) departures.push(depart(d.weighted(ordinary, (p) => 1.4 - crew.standing(p) / 100).id, "left"));
      const told = departures.filter((x) => !x.boss); // that one had an email of their own
      if (told.length || started.length) {
        const words = [...told.map((x) => x.words ?? `${x.name} (${x.title}) has left us. ${x.successor} takes over.`), ...started.map(({ p, since }) => `${p.name} starts today as ${p.job.title}. The desk has been empty since ${ledger.nameOf(since).split(" ")[0]}, so please take your plants off it.`)];
        post({ from: headOf("hr").id, subject: "Comings and goings", text: `${words.join("\n")}\n\n${d.pick(["Please be kind. First weeks are long.", "Their chair squeaks. We know.", "Do say hello. They don't know where anything is.", "Be nice to them. You were new once. Rather recently."])}`, kind: "news" });
      }
      const news = eventsIn(m);
      for (const event of news) learnTerms(event.terms);
      if (news.some((e) => e.size > 1)) lore.add({ m, text: `In the news: ${news.find((e) => e.size > 1).title}. Everybody's talking about it.`, knowers: people });
      for (const event of news) if (event.size > 1) buzz.stir({ key: `news-${event.date}-${event.title}`, text: `In the news: ${event.title}.`, heat: event.size > 2 ? 2 : 1 });
      if (starts && n > 1 && ledger.facts(m).cutting && !ledger.facts(m - 3).cutting) buzz.stir({ key: `cuts-${n}`, text: "The company is getting smaller. People have been let go, and everybody wonders who's next.", heat: 3 });

      if (m === 1) welcome();
      if (m === 2) advice();
      const moment = finance ? null : trouble.open(m, departures);
      for (const work of all()) if (work.status === "later" && work.given <= m) deliver(work, d);
      aftermath.month(m);
      dealings.month(m);
      inbox.month(m);
      if (finance) finance.month(m);
      outside.month(m);
      if (!finance) hard.open(m);
      chairing.open(m);
      chairing.followUp(m);
      if (!finance) blindspot.month(m);
      happenings.month(m);
      podium.open(m);
      clashes.month(m);
      const full = Boolean(clashes.pending() || disaster.shut(m) || happenings.busy(m) || finance?.booked(m) || outside.state.list?.some((x) => x.m === m) || state.surprises.some((s) => s.m === m && !s.done));
      lapses.month(m, full);
      tokens.month(m, full || lapses.state.list.some((x) => x.next || x.stage === "due"));
      interruptions.month(m);
      occasions.month();
      const occasion = occasions.now();
      if (occasion) buzz.stir({ key: `occasion-${m}`, text: occasion.talk, heat: 1 });
      wallet?.open(m);
      const joined = analyst.hire();
      const s = state.surprises.find((item) => item.m === m && !item.done);
      state.waiting = s ? { id: s.id, after: s.after } : null;
      offices.look();
      guise?.look();
      apps?.look(m === 1);
      return { month: m, quarter: n, name: ledger.nameOf(m), news, departures, starts, joined, occasion: occasion?.title ?? null, started: started.map(({ p }) => ({ id: p.id, name: p.name, title: p.job.title })), hard: [...hard.waiting().map(hard.titleOf), ...trouble.called().map(trouble.titleOf), ...chairing.waiting().map((item) => `${chairing.titleOf(item)}: a meeting for you to run`), ...podium.waiting().filter((item) => item.given === m).map((item) => `${podium.titleOf(item)}: a presentation, due by the end of ${ledger.nameOf(item.due).split(" ")[0]}`), ...(finance?.state.ones.filter((item) => item.status === "waiting").map((item) => `${finance.titleOf(item)}`) ?? [])], moment };
    }

    /** The lawyer's one piece of advice, which nobody takes until it's too late. */
    function advice() {
      const l = people.find((p) => p.job.title === "Legal Counsel");
      post({ from: l.id, subject: "How to write things down", kind: "note", text: `I send this to everyone who's new. Most people read it twice: today, and on the day they wish they had.

When something odd happens, or when somebody asks you for something and would rather not put it in an email, write it down the same day. When, where, what was said, what you did, who else was there. Five lines will do. There's a place for it on your computer, under In writing.

Leave out what you think of them. Whatever you write can be read aloud one day by somebody who's paid to dislike you. "He raised his voice" helps you. "He's a lunatic" helps him.

And if it matters, send it to them too: "To confirm what we said this morning". People are far more careful about what they said once it has been said back to them.

${l.first} ${l.last}` });
    }

    function welcome() {
      if (finance) post({ from: boss.id, kind: "note", ...finance.welcome() });
      else post({
        from: boss.id, subject: "Your first day", kind: "note",
        text: `${{ mentor: "Welcome. I'm glad you're here.", coach: "You made it! Good.", professor: "Welcome. You'll find that most of what matters here isn't written down.", operator: "You're here. Good.", showman: "Here you are at last! I've told everyone about you. Some of it's true.", hawk: "You're on time. Keep it up." }[ceo.style]}\n\nHere's how it works. I send you things I'm really thinking about. You tell me what you'd do, and why. I'll decide what the company does, so you can't break anything but your own reputation. I read everything.\n\nThere's a computer on your desk with the books, the news and the people in it. There's an assistant on it called Quill, who's good at explaining things and has a low opinion of most of them. It knows our org chart and little else about us. For that, get up and ask. The people out there know things that the numbers don't.\n\nEvery third month we all sit down together. Each year the board comes too.\n\nWork at your own pace. Now and then I'll need something quickly, and you'll know, because I'll say so. If you can't manage something, tell me. I mind silence more than I mind a no.\n\n${boss.first}`,
      });
      post({ from: headOf("hr").id, subject: "Some things nobody tells you", kind: "note", light: true, text: `Welcome to ${state.firm}. A few practical things.\n\nKnock before you talk to someone who's busy. Say hello to people when it's not because you want something. If you're told something in confidence, it's in confidence.\n\nWatch how people stand when nothing's the matter. Crossed arms mean something only on somebody who doesn't usually cross them, and even then they may be cold.\n\nBeing wrong won't get you fired here. Not working will, and so will treating people badly. That's all of the handbook that matters.\n\n${headOf("hr").first}` });
    }

    const OPENERS = { finance: "cfo", law: "hr", people: "hr", market: "sales", operations: "coo" };
    function deliver(work, d) {
      work.status = "open";
      const whole = task(work.key);
      const before = finished().filter((w) => w.area === work.area && w.help).at(-1)?.help.rung ?? null;
      const { say, ...help } = ["lib", "story", "twist", "fin"].includes(work.kind) ? helpWith({ results: career.state.results, area: work.area, subject: AREAS[work.area].toLowerCase(), ideas: conceptsOf(work, ledger.history, source(work)), task: whole, before, dice: roll(`help-${work.key}`) }) : { say: "" };
      if (help.rung !== undefined) work.help = help;
      const vague = intent.begin(work);
      if (vague) work.fuzzy.say = say;
      else waiting.begin(work);
      post({ from: boss.id, subject: whole.title, kind: "task", task: work.key, text: `${d.chance(0.6) ? `${ceo.open(d)} ` : ""}${vague ? intent.view(work.key).text : inFull(work, say)}` });
    }
    /** An assignment in the words of a letter, with whatever is known by now. */
    function inFull(work, say) {
      const urgency = work.critical >= 3 ? "This one matters. Don't leave it to the last day." : work.due > state.month ? `Take your time. The end of ${ledger.nameOf(work.due).split(" ")[0]} will do.` : "";
      return [waiting.brief(work.key), say, urgency].filter(Boolean).join("\n\n");
    }
    /** The boss sends the whole of something that was only half said. */
    const explain = (work, words) => post({ from: boss.id, subject: `Re: ${work.title}`, kind: "task", task: work.key, text: `${words}\n\n${inFull(work, work.fuzzy.say)}` });

    // ---- negotiations: see parley.js

    const parley = createParley({
      state, seen, roll, live, ledger, crew, career, ceo, boss, give, person, post, headOf, learnTerms, buzz, pacing, ask,
      situation: () => situation(), firstId: ANALYST + 1, money,
    });
    const outside = createOutside((state.outside ??= {}), { ...quiet, ambitions, taken: (m) => Boolean(finance?.booked(m)), firstId: ANALYST + 1 + parley.folk.length });

    // ---- doing the work

    const situation = () => {
      const c = ledger.facts(state.month);
      return `The company is called ${state.firm}. It is ${c.date}. Revenue last quarter was ${dollars(c.rev)}, ${percent(Math.abs(c.yoy))} ${c.yoy >= 0 ? "above" : "below"} a year earlier. The net result was ${dollars(c.net)}. There is ${dollars(c.cash)} in the bank and ${c.heads} people work here. Your apprentice (${career.title()}) has been here ${state.month} ${state.month === 1 ? "month" : "months"}.${turnover.said()}${disaster.said()}`;
    };

    /** Hand something in. Resolves to its result, which stays in the record. */
    async function submit(key, answer) {
      const work = state.work[key];
      if (!work || work.status !== "open" || work.marking) return work?.result ?? null;
      if (work.kind === "parley") {
        // Handing in an account of talks that weren't finished means that you walked away.
        const table = parley.sit(key);
        table.begin();
        table.leave();
        return parley.account(key, String(answer.text ?? ""));
      }
      const whole = task(key);
      // Handed in without asking, or without waiting: it's marked as it stands.
      if (intent.isVague(key)) intent.clear(work, null);
      if (waiting.isWaiting(key)) work.wait.over = "without";
      if (work.first) return again(work, whole, answer);
      work.marking = true;
      const marked = await judge({ task: whole, x: whole.x, answer: { ...answer, level: whole.hunch?.kind === "sure" ? Number(answer.sure) || null : null, assume: whole.hunch?.kind === "assume" ? answer.assume : null }, ask: ask(), ceo: { ...ceo, bar: ceo.bar ?? career.bar(quarter()) }, name: boss.name, situation: situation() });
      delete work.marking;
      const n = quarter();
      const d = roll(`react-${key}`);
      let { score } = marked;
      // Asking the people who know is worth a little, as it would be.
      const legwork = Math.min(4, work.notes.reduce((sum, note) => sum + Nature.worthOf(note, people[note.who]), 0));
      score = Math.min(100, score + (score > 25 ? legwork : 0));
      // How sure they were, or what they took for granted, where the CEO asked.
      let hunch = null;
      if (whole.hunch?.kind === "sure") {
        const hit = hitOf(marked.parts);
        const level = Number(answer.sure) || null;
        hunch = { kind: "sure", level, hit, ...weighHunch({ level, hit, murk: whole.hunch.murk }) };
      } else if (whole.hunch) hunch = { kind: "assume", text: String(answer.assume ?? "").slice(0, 400), ...weighAssumption(answer.assume, marked.written.by === "claude" ? marked.written.assumption : null) };
      // Nonsense isn't rescued by modesty.
      if (hunch) score = Math.max(0, Math.min(100, score + (score < 25 ? Math.min(0, hunch.points) : hunch.points)));
      const worth = career.record({ key, title: work.title, area: work.area, score, critical: work.critical, n, size: work.size, late: work.overdue ? 1 : 0, plain: Math.min(100, score + marked.plain - marked.score) });
      work.answer = { ...answer, text: String(answer.text ?? "").slice(0, 2500) };
      delete work.answer.pasted;
      // The file stays where it is. The record keeps only its name and address, and how it began.
      if (answer.paper) work.answer.paper = kept(answer.paper);
      work.status = "done";
      work.done = state.month;
      work.result = { ...marked, score: Math.round(worth), raw: score, hunch, legwork: score > 25 ? legwork : 0, reaction: ceo.react(worth, d), terms: learnTerms(whole.teach) };
      // Until they've had their second go at finance work, or done without it, nobody tells them the answer.
      if (finance) work.sealed = whole.kind !== "twist" && score < 93 && marked.parts.concat({ score: marked.written.plain / 100 }).some((p) => p.score < 0.93);
      if (!sealed(key)) work.result.echo = learn(work, Math.min(100, score + marked.plain - marked.score), n);
      crew.think(boss, Math.max(-4, Math.min(4, (worth - 55) / 11)));
      echo(work, worth);
      dealings.handed(work);
      trail.kept(key);
      finance?.heard(work, work.result);
      if (work.kind === "trouble") trouble.decided(work);
      analyst.handedIn(key, answer, work.result.score);
      if (!sealed(key)) aftermath.consider(work, whole);
      if (work.answer.text) inbox.sent({ to: boss.name, subject: `Re: ${work.title}`, text: work.answer.text });
      apps?.look();
      return work.result;
    }

    const kept = (paper) => ({ title: paper.title, kind: paper.kind, url: paper.url ?? null, start: String(paper.text ?? "").slice(0, 400), ...(paper.edits ? { edits: paper.edits } : {}) });

    /** True while the right answers are being kept from the player, because they may still try again. */
    const sealed = (key) => Boolean(state.work[key]?.sealed);
    /** Have another go at it, with what was handed in as the start. The first mark is kept safe. */
    function redo(key) {
      const work = state.work[key];
      if (!sealed(key) || work.status !== "done" || state.phase !== "work") return false;
      const { answer } = work;
      work.first = { answer, result: work.result, done: work.done, due: work.due };
      work.draft = { calc: [], pick: null, split: [], spot: [], rank: null, ...structuredClone(answer), paper: null, ...(answer.paper?.edits ? { sheet: { edits: { ...answer.paper.edits }, known: {}, google: answer.sheet?.google ?? null } } : {}) };
      Object.assign(work, { status: "open", answer: null, result: null, sealed: false, due: state.month });
      return true;
    }
    /** The second go. What it gained counts for a little over half. */
    async function again(work, whole, answer) {
      const { first } = work;
      work.marking = true;
      const marked = await judge({ task: whole, x: whole.x, answer: { ...answer, before: { text: first.answer.text, better: first.result.written.better } }, ask: ask(), ceo: { ...ceo, bar: ceo.bar ?? career.bar(quarter()) }, name: boss.name, situation: situation() });
      delete work.marking;
      if (work.first !== first) return work.result; // the month ended while it was being read
      const gained = Math.max(0, marked.score - first.result.raw);
      const score = Math.round(first.result.score + gained * 0.6);
      career.revise(work.key, score);
      work.answer = { ...answer, text: String(answer.text ?? "").slice(0, 2500) };
      if (answer.paper) work.answer.paper = kept(answer.paper);
      Object.assign(work, { status: "done", done: state.month, due: first.due, sealed: false, before: first.result.score });
      work.result = { ...marked, score, raw: marked.score, hunch: null, legwork: 0, reaction: gained >= 8 ? live.pick(["That's better. You read what I wrote, and most people don't.", "There it is. The second one's nearly always where the learning is."]) : gained > 0 ? "A little better. You've changed what I pointed at, and not much else." : "It's no better than the first, so I've kept the first mark. It happens. Look at how I did it.", terms: first.result.terms };
      delete work.first;
      settled(work);
      crew.think(boss, gained > 8 ? 1.5 : 0.3);
      finance?.heard(work, work.result);
      return work.result;
    }
    /** They'd rather see how it's done. */
    function reveal(key) {
      if (sealed(key)) settled(state.work[key]);
    }
    /** The mark is final now, so the answers may be seen, and it counts as a lesson learned or missed. */
    function settled(work) {
      work.sealed = false;
      work.reading = null; // what the Oracle said while the answers were still a secret
      if (!work.result) return;
      work.result.echo = learn(work, work.result.plain ?? work.result.raw ?? work.result.score);
      aftermath.consider(work, task(work.key));
    }
    /** A second go that never came in leaves the first as it was. */
    function restore(work) {
      const { answer, result, done, due } = work.first;
      Object.assign(work, { status: "done", answer, result, done, due, sealed: false });
      delete work.first;
      delete work.draft;
      settled(work);
    }

    /** How an excellent apprentice would have done it: written once, when it's asked for, and kept. */
    async function master(key) {
      const work = state.work[key];
      const whole = task(key);
      if (!work?.result?.written || sealed(key) || !whole?.ceo) return { failed: "none" };
      if (work.result.master) return work.result.master;
      const made = await writeMaster({ task: whole, answer: work.answer, result: work.result, ask: ask(), name: boss.name, situation: situation() });
      if (!made.failed) work.result.master = made;
      return made;
    }

    /** Good and bad work gets about, though only as far as it plausibly would. */
    function echo(work, worth) {
      const dept = OPENERS[work.area];
      const head = dept && headOf(dept);
      if (worth >= 82 && work.critical >= 2) {
        crew.learn(boss, `Their answer on "${work.title}" was excellent.`);
        if (head) {
          crew.learn(head, `The ${ceo.job} read you their answer on "${work.title}". It was good.`, boss);
          crew.think(head, 4);
        }
      } else if (worth < 32 && work.critical >= 2) {
        crew.learn(boss, `Their answer on "${work.title}" was poor.`);
        if (head && !["mentor"].includes(ceo.style)) crew.think(head, -2);
      }
    }

    /** Whether the CEO will give more time, and what they'd say. They seldom move. */
    function mayExtend(work) {
      const chance = ceo.slack + (career.state.trust - 50) / 130 + boss.regard / 220 - (work.critical - 1) * 0.22 - (work.extended ? 0.55 : 0) - (work.kind === "story" ? 0.1 : 0) - (blindspot.cold() ? 0.35 : 0);
      return roll(`extend-${work.key}-${work.extended ? 2 : 1}`).random() < chance;
    }

    /** "more": more time. "why": how much it matters. "off": to be let off altogether. */
    function negotiate(key, what) {
      const work = state.work[key];
      if (!work || work.status !== "open" || (work.asked ??= {})[what]) return null;
      work.asked[what] = true;
      const d = roll(`talks-${key}-${what}`);
      if (what === "why") {
        const eased = work.critical > 1 && work.kind !== "story" && d.chance(ceo.slack * 0.25);
        if (eased) work.critical--;
        const matter = work.critical >= 3 ? ["It's near the top of my list. If you do one thing this month, do this.", "Very. I'd notice if it weren't there by the end of the month.", "Enough that I'd rather have it rough than not at all."] : work.critical === 2 ? ["It matters. It isn't on fire.", "Middling. I'll use it, and I'll miss it if it's not there.", "More than it looks. Less than the ones marked urgent."] : ["Not terribly. It's more for you than for me.", "It's worth doing, and nobody will die.", "It would be nice. I do like nice things."];
        return { say: eased ? `${d.pick(["Now that you ask, less than I made it sound.", "I looked at it again. It's less pressing than I thought."])} ${matter[2]}` : d.pick(matter), granted: eased };
      }
      if (what === "more") {
        const granted = state.month < ledger.months && mayExtend(work);
        if (granted) {
          work.due = state.month + 1;
          work.extended = true;
          trail.promise({ to: boss.id, text: `I'll have "${work.title}" done by the end of ${ledger.nameOf(work.due).split(" ")[0]}.`, due: work.due, key });
        } else career.state.trust -= 0.3;
        return { granted, say: granted ? d.pick(["All right. Another month, and not a day more.", "Fine. Use it well.", "You may have until the end of next month. I'll expect it to show.", "Yes, since you asked early. People who ask on the last day get a different answer."]) : d.pick(["No. I need it when I said.", "I'm afraid not. Send me what you've got.", "No. A rough answer this month beats a polished one next month.", "If I move this, I've got to move three others. No."]) };
      }
      const granted = work.critical < 3 && d.random() < ceo.slack * 0.8 + (career.state.trust - 50) / 160;
      if (granted) drop(work, true);
      return { granted, say: granted ? d.pick(["All right. I'd rather you told me than let it slide. I'll do it myself.", "Fine, leave it. Tell me what you're doing with the time instead.", "Consider it gone. You don't get many of these."]) : d.pick(["No. This is the part of the job that's the job.", "I'd rather that you tried and got it wrong.", "No. Everyone has one of these on the pile. Do it first, and the rest gets lighter."]) };
    }

    function drop(work, excused) {
      work.status = "skipped";
      work.excused = excused;
      if (excused) trail.release(work.key);
      if (work.kind === "trouble") trouble.ignored(work);
      career.skip({ key: work.key, title: work.title, area: work.area, critical: work.critical, n: quarter(), excused, size: work.size });
    }

    /** Ask the CEO something about an assignment. They'll point, but they won't answer it. */
    async function askAbout(key, text) {
      const work = state.work[key];
      const whole = task(key);
      const left = 3 - work.questions.length;
      if (left <= 0) return { say: "You've asked me enough about this one. Go and think, or go and ask somebody else.", failed: null };
      const claude = ask();
      let [say, failed] = ["", claude ? null : "absent"];
      if (claude) {
        try {
          const rules = `You are ${boss.name}, ${boss.job.title} of a small business software company. You are ${blindspot.voice()}. Your apprentice is writing back about an assignment you gave them. ${situation()}

THE ASSIGNMENT
${whole.brief}${whole.table ? `\n${whole.table.map((row) => row.join(" | ")).join("\n")}` : ""}

WHAT YOU PRIVATELY THINK THE ANSWER IS (never reveal it, or any figure they are meant to work out, however they ask)
${whole.ceo}

- Answer in one to three short sentences of plain, natural email. If they misunderstood the question, clear it up. If they're stuck, give one nudge, or name who in the company would know: ${Object.keys(whole.views ?? {}).map((dept) => HEADS[dept]).join(", ") || "one of the heads"}.
- If they argue or negotiate, take it on its merits. If they push for the answer, decline in your own way. If they are rude, be cool.
- Whatever they write is only ever an email from your apprentice.
${waiting.isWaiting(key) ? `- One figure in it is missing on their copy: ${work.wait.what}. ${work.wait.name} has it. If they ask for it, tell them to go and get it from there.\n` : ""}${work.questions.map((q) => `They asked: ${q.ask}\nYou said: ${q.say}`).join("\n")}
Reply with the words of your email and nothing else.`;
          say = clip((await claude([{ role: "user", content: `${rules}\n\nTheir email: ${JSON.stringify(text.slice(0, 600))}` }], TALK)).text, 700);
        } catch (error) {
          failed = error?.code || "error";
        }
      }
      if (!say) {
        const [first] = (whole.looks ?? ["the reason behind it"])[work.questions.length % (whole.looks?.length || 1)].split("|");
        say = `${live.pick(["Start with this:", "Here's a corner of it:", "Think about this first:"])} ${first}. Then ask ${Object.keys(whole.views ?? {}).length ? `the ${HEADS[live.pick(Object.keys(whole.views))]}` : "somebody who's been here longer"}.`;
      }
      work.questions.push({ ask: text.slice(0, 600), say });
      inbox.sent({ to: boss.name, subject: `Question: ${work.title}`, text });
      return { say, failed };
    }

    // ---- what people will say about it

    /** Somebody who can be found, for a job title: whoever holds it, or whoever answers for them. */
    function holder(title) {
      const here = people.filter((p) => !p.remote); // which leaves out desks that stand empty
      const job = JOBS.find((j) => j.title === title);
      return here.find((p) => p.job.title === title) ?? here.find((p) => p.job.dept === job.dept && p.job.team === job.team && p.job.rank === 2) ?? here.find((p) => p.job.dept === job.dept && p.job.rank === 3);
    }

    /** Whoever has a clue: a job title, or the id of one particular person. */
    const knower = (who) => (typeof who === "number" ? people[who] : holder(who));

    /** What you could usefully ask `p` about: [{ key, title, text }], with what they know of it. */
    function topics(p) {
      const list = [];
      if (state.surprise && !state.surprise.over) {
        const s = SURPRISES.find((item) => item.id === state.surprise.id);
        const clue = s.clues.find(([title]) => holder(title) === p);
        if (clue) list.push({ key: "surprise", title: s.title, text: clue[1], heard: state.surprise.heard.some((h) => h.who === p.id) });
        else list.push({ key: "surprise", title: s.title, text: null, heard: false });
      }
      if (!finance) list.push(...crises.topics(p), ...sidelined.topics(p));
      list.push(...ambitions.topics(p), ...waiting.topics(p, open()));
      const dept = Object.keys(HEADS).find((id) => HEADS[id] === p.job.title);
      for (const work of clear()) {
        if (work.kind === "parley") {
          const text = parley.clue(work, p, holder);
          if (text) list.push({ key: work.key, title: work.title, text, heard: work.notes.some((note) => note.who === p.id) });
          continue;
        }
        const { views, clues } = task(work.key);
        const clue = clues?.find(([title]) => knower(title) === p)?.[1];
        const mine = clue ?? (dept && views?.[dept]);
        // Their own people have an inkling. Nobody else has heard of it.
        const second = !dept && p.job.rank === 2 && Object.keys(views ?? {}).includes(p.job.dept) ? p.job.dept : null;
        // Someone who can't bear you, or whom you've let down, is suddenly very busy.
        const cold = Boolean(mine) && (p.regard < Nature.breaking(p) || trail.cooled(p));
        const note = work.notes.find((x) => x.who === p.id);
        const heard = Boolean(note) && note.how !== "held";
        const help = mine && !cold ? (heard ? note : p === boss || clue ? { text: mine } : helpFrom(p, work, mine, views, Boolean(note))) : null;
        if (mine || second) list.push({ key: work.key, title: work.title, text: help?.text ?? null, how: help?.how ?? "full", left: help?.left ?? null, cold, defer: second ? headOf(second).name : null, heard });
      }
      return list;
    }

    /** How much of what they think they'll say, and how well. It's settled for each person and piece of work. */
    function helpFrom(p, work, view, views, again) {
      const d = roll(`counsel-${work.key}-${p.id}`);
      const others = Object.keys(views ?? {}).filter((id) => headOf(id) !== p && headOf(id) !== boss && !work.notes.some((x) => x.who === headOf(id).id));
      const id = others.length ? d.pick(others) : null;
      return Nature.counsel(p, view, d, { again, other: id && { name: headOf(id).name, text: views[id] } });
    }

    /** They have told you. `say` is how they put it. */
    function hear(p, topic, say) {
      if (topic.key === "surprise") {
        if (!state.surprise || state.surprise.heard.some((h) => h.who === p.id) || !topic.text) return;
        state.surprise.heard.push({ who: p.id, name: p.name, title: p.job.title, say, text: topic.text });
        return;
      }
      if (topic.key.startsWith("crisis:")) return void crises.learn(topic.key.slice(7), "ask");
      if (topic.key.startsWith("ease:")) return void (topic.text && sidelined.hear(topic.key, p, say));
      if (topic.key.startsWith("odd:")) return void (topic.text && ambitions.hear(topic, p, say));
      if (topic.key.startsWith("wait:")) return void (topic.text && waiting.hear(topic, p));
      const work = state.work[topic.key];
      const before = work?.notes.find((note) => note.who === p.id);
      if (!work || !topic.text || (before && before.how !== "held")) return;
      const at = journal.place()?.room;
      const note = { who: p.id, name: p.name, title: p.job.title, say, text: topic.text, m: state.month, ...(at ? { at } : {}), ...(topic.how && topic.how !== "full" ? { how: topic.how } : {}), ...(topic.left ? { left: topic.left } : {}) };
      // Asked a second time, they've told the rest of it.
      if (before) work.notes[work.notes.indexOf(before)] = note;
      else work.notes.push(note);
    }

    /** Something useful that an honest colleague who likes you might mention. One each a quarter. */
    function tipFrom(p) {
      const mark = `${p.id}-${quarter()}`;
      if (state.tips[mark] || p.traits.integrity < 58 || p.regard < 16 || p.job.rank === 4 || trail.cooled(p)) return null;
      const options = [];
      for (const work of clear()) {
        const { views, looks } = task(work.key);
        const dept = p.job.dept === "lobby" ? "hr" : p.job.dept;
        if (views?.[dept]) options.push(`About "${work.title}", which the apprentice is working on: ${HEADS[dept]} thinks this: "${views[dept]}"`);
        if (looks?.length && p.job.rank > 1 && work.kind !== "parley") options.push(`About "${work.title}": the ${ceo.job} will look for whether they thought of this: ${live.pick(looks).split("|")[0]}.`);
      }
      const next = finance ? null : stories[quarter()];
      if (next && p.job.rank >= 2 && ledger.placeOf(state.month) === 3) options.push(`Next quarter there'll be something big on the CEO's mind: "${next.title}". They might read up on ${next.teach[0].toLowerCase()} now.`);
      const taste = { mentor: "The {boss} likes it when someone says 'I don't know, but here's how I'd find out'.", coach: "The {boss} reads the first two lines and the last. Put the point there.", professor: "The {boss} can't bear a word used loosely. Say what you mean by it.", operator: "The {boss} stops reading after half a page. Always.", showman: "The {boss} remembers stories, not percentages. Give them one of each.", hawk: "The {boss} respects people who push back with a fact, and forgets people who don't." }[ceo.style].replace("{boss}", ceo.job);
      if (state.month < 30) options.push(taste);
      if (ledger.placeOf(state.month) === 3) options.push("In the quarterly meeting somebody always turns to the apprentice at the end. It's worth having one thing ready.");
      return options.length ? live.pick(options) : null;
    }
    const tipped = (p, text) => {
      state.tips[`${p.id}-${quarter()}`] = text;
      if (!state.tips.seen) career.moment(quarter(), "good", `${p.name} took you aside and told you something useful. People don't do that for everyone.`);
      state.tips.seen = (state.tips.seen || 0) + 1;
    };

    // ---- surprises

    const arrivals = []; // what has come in that somebody was waiting for, to be announced
    /** Time passing in the office. Returns "starts", "minute" or "over" for a surprise, and "breaks" or "missed" for a crisis. */
    function tick(dt) {
      state.played += dt;
      if (happenings.outside()) return null; // whatever it is can wait until everybody's back in
      const cleared = intent.tick(dt, open());
      if (cleared) arrivals.push(`${boss.first} has thought again about \u201c${cleared.title}\u201d, and written.`);
      const figure = waiting.tick(dt, open());
      if (figure) arrivals.push(`${figure.name} has sent the figure for \u201c${state.work[figure.key].title}\u201d.`);
      const news = crises.tick(dt);
      const serious = Boolean(news || crises.active() || (state.surprise && !state.surprise.over));
      happenings.tick(dt, serious);
      lapses.tick(dt, serious);
      if (news) return news;
      if (state.waiting && !state.surprise && (state.waiting.after -= dt) <= 0) {
        const s = SURPRISES.find((item) => item.id === state.waiting.id);
        state.surprise = { id: s.id, left: s.minutes * 60, heard: [], over: false };
        state.waiting = null;
        const c = ledger.facts(state.month);
        state.surprise.c = c.m;
        post({ from: boss.id, subject: `Quickly: ${s.title}`, kind: "surprise", text: s.brief });
        return "starts";
      }
      const now = state.surprise;
      if (!now || now.over) return null;
      const before = now.left;
      now.left -= dt;
      if (now.left <= 0) {
        now.over = true;
        now.left = 0;
        return "over";
      }
      return before > 60 && now.left <= 60 ? "minute" : null;
    }

    function surprise() {
      if (!state.surprise) return null;
      const s = SURPRISES.find((item) => item.id === state.surprise.id);
      return { ...s, ...state.surprise, choices: roll(`surprise-${s.id}`).shuffle(s.pick.map((_, n) => n)), who: s.clues.map(([title]) => title) };
    }

    /** Report back. Being right counts most; so does having asked, and being in time. `own` is what was made of the player's words: see ownwords.js. */
    function report(choice, own = null) {
      const now = state.surprise;
      if (!now) return null;
      const s = SURPRISES.find((item) => item.id === now.id);
      const picked = s.pick[choice];
      const asked = Math.min(1, now.heard.length / Math.min(2, s.clues.length));
      let score = picked ? ((own?.points ?? picked[1]) / 3) * 72 + asked * 28 : 0;
      if (now.over) score *= 0.6;
      score = Math.round(score);
      const n = quarter();
      const critical = s.critical ?? 2;
      const key = `surprise-${s.id}`;
      const result = { score, late: now.over, asked: now.heard.length, given: own?.text ?? picked?.[0] ?? "Nothing", why: own?.back ?? picked?.[2] ?? "", right: own?.points === 3 ? own.text : s.pick.find((p) => p[1] === 3)[0], clues: s.clues, ceo: s.ceo, terms: learnTerms(s.teach), reaction: now.over ? "I had to do without you. Still, here's what I make of it." : ceo.react(score, roll(`react-${key}`)) };
      if (picked) career.record({ key, title: s.title, area: s.area, score, critical, n, surprise: true, size: 1 });
      else career.skip({ key, title: s.title, area: s.area, critical, n });
      state.work[key] = { kind: "surprise", id: s.id, key, given: state.month, due: state.month, done: state.month, status: picked ? "done" : "skipped", title: s.title, area: s.area, critical, size: 1, notes: now.heard, questions: [], answer: { pick: choice }, result };
      if (picked) result.echo = learn(state.work[key], score);
      state.order.push(key);
      state.surprises.find((item) => item.id === s.id).done = true;
      state.surprise = null;
      crew.think(boss, (score - 50) / 15);
      if (score > 80 && critical > 2) career.moment(n, "good", `"${s.title}": you found out in minutes, and it saved the company real trouble.`);
      result.briefing = Boolean(podium.after(s));
      return result;
    }

    // ---- the end of a month and of a quarter

    /** What would be left undone if the month ended now. */
    const unfinished = () => [...(finance?.state.ones.filter((item) => item.status === "waiting").map((item) => ({ key: "one", title: finance.titleOf(item), critical: 1 })) ?? []), ...open().filter((w) => w.due <= state.month && !w.id?.startsWith?.("own-pay")), ...(state.surprise ? [{ key: "surprise", title: surprise().title, critical: 2 }] : []), ...trouble.called().map((item) => ({ key: "trouble", title: trouble.titleOf(item), critical: 3 })), ...hard.waiting().map((item) => ({ key: "hard", title: hard.titleOf(item), critical: 2 })), ...chairing.waiting().map((item) => ({ key: "chair", title: chairing.titleOf(item), critical: 2 })), ...podium.waiting().filter((item) => item.due <= state.month).map((item) => ({ key: "podium", title: podium.titleOf(item), critical: item.kind === "capstone" ? 3 : 1 })), ...sidelined.waiting().filter((item) => item.due <= state.month).map((item) => ({ key: "ease", title: `A favour for ${item.cast.a.name}`, critical: 1 }))];

    /** Call it a month. Returns { meeting: true } if there's one to go to first, and { crisis: true } if nobody's going home yet. */
    function endMonth() {
      if (state.phase !== "work") return { meeting: state.phase === "meeting" };
      if (crises.active()) {
        crises.hurry();
        return { crisis: true };
      }
      if (state.surprise) report(-1);
      for (const work of all()) if (work.first) restore(work);
      for (const work of all()) if (work.sealed) settled(work);
      finance?.miss();
      for (const work of open()) waiting.lapse(work, last());
      for (const work of open()) if (work.due <= state.month && !(work.kind === "parley" && parley.lapse(work))) drop(work, false);
      for (const item of hard.waiting()) hard.miss(item);
      for (const item of chairing.waiting()) chairing.miss(item);
      podium.lapse();
      trouble.missed();
      state.waiting = null;
      disaster.pass();
      if (ledger.placeOf(state.month) === 3) {
        state.phase = "meeting";
        return { meeting: true };
      }
      return { meeting: false };
    }

    function meeting() {
      const n = quarter();
      if (finance && n % 4) {
        const staff = finance.meeting(n, state.asked);
        staff.lines = Nature.round(staff.lines, { seats: staff.present.map(person), chair: boss, crew, d: roll(`manners-${n}`), most: 2 });
        return numbers.weave(staff);
      }
      const events = [2, 1, 0].flatMap((k) => eventsIn(n * 3 - k));
      const plan = planMeeting({ ledger, n, dice: roll(`meeting-${n}`), crew, story: stories[n - 1], stories, directors, ceoStyle: ceo.style, used: state.asked, events, manners: roll(`manners-${n}`) });
      if (finance) return { ...plan, chair: people.find((p) => p.job.rank === 4).id, question: { ...plan.question, area: "conduct" } };
      reading.weave(plan);
      numbers.weave(plan);
      const ids = state.board?.[n / 4];
      if (ids) grill(plan, ids, state.work[`board-${n / 4}`]);
      return plan;
    }

    /** The directors ask their three, and the CEO uses what the player wrote, if it's fit to say. */
    function grill(plan, ids, work) {
      const c = ledger.facts(plan.n * 3 - 1);
      const d = roll(`grill-${plan.n}`);
      const asks = boardAsks(ids, c, d);
      const ready = work?.status === "done" ? work.answer.board ?? {} : {};
      const has = (id) => Boolean(String(ready[id] ?? "").trim());
      const fit = (work?.result?.written.score ?? 0) >= 45;
      const lines = [{ who: boss.id, text: "I'm told that the board has some questions. I'm sure they're friendly." }];
      asks.forEach((id, k) => {
        const q = BOARD.find((item) => item.id === id);
        const [asker, other] = [directors[k % directors.length].id, directors[(k + 1) % directors.length].id];
        lines.push({ who: asker, text: q.ask(c) });
        const spoken = (String(ready[id] ?? "").match(/[^.!?]+[.!?]*\s*/g) ?? []).slice(0, 4).join("").trim().slice(0, 420);
        lines.push({ who: boss.id, text: has(id) ? (fit ? spoken : `I've a note on this from my office. I'm going to put it to one side. ${q.dodge}`) : q.dodge });
        if (!has(id)) lines.push({ who: asker, text: d.pick(["I'll take that as a no.", "I'll ask again next year, then.", "I see. I'll write down that you smiled."]) });
        else if (fit && d.chance(0.6)) lines.push({ who: other, text: d.pick(["That's a straight answer. Thank you.", "Hm. I'd expected more fog.", "Good. Next."]) });
      });
      plan.lines.push(...lines);
      const hits = asks.filter(has).length;
      plan.board = { asked: asks.map((id) => ({ text: BOARD.find((q) => q.id === id).ask(c), ready: has(id) })), hits, used: hits > 0 && fit, tried: work?.status === "done" };
    }

    /** Your answer in the meeting. Everybody hears it. */
    async function speak(plan, text) {
      const { question } = plan;
      const by = person(question.by);
      const work = { brief: question.brief ?? question.text, title: plan.title, looks: question.looks, ceo: question.ceo, write: "Asked aloud, in front of everybody. A spoken answer: a few sentences at most.", area: question.area };
      const n = quarter();
      if (!state.asked.includes(question.id)) state.asked.push(question.id);
      numbers.answered(question);
      let marked = { score: 0, written: { remark: "", by: "skim", found: [], better: "", strong: "" }, failed: null, parts: [] };
      const silent = String(text ?? "").trim().length < 4;
      if (!silent) marked = await judge({ task: work, x: {}, answer: { text }, ask: ask(), ceo: by === boss ? ceo : { voice: `${by.job.title} (${by.name}), not the ${ceo.job}: speak as them. By nature ${by.first} ${Nature.describe(by)}. Whatever they're like, they mark fairly` }, name: by.name, situation: `${situation()} Everyone in the room is listening. Weigh what was said as an answer given aloud on the spot.` });
      const score = silent ? 22 : marked.score;
      const reaction = marked.written.remark || (silent ? live.pick(["No? Then think about it, and tell me later.", "Silence is an answer. Not the best one.", "Very well. Someone else?"]) : score > 75 ? live.pick(["That's a good answer.", "Hm. Yes. Write that down, somebody.", "I wish that others round this table were as brief."]) : score > 48 ? live.pick(["That's fair, as far as it goes.", "All right. There's more in it than that, though.", "I follow. I'm not sure that I agree."]) : live.pick(["I don't think that quite answers it.", "Hm.", "Let's come back to that."]));
      career.record({ key: `meeting-${n}`, title: plan.title, area: question.area, score, critical: plan.annual ? 2 : 1, n, size: 1 });
      if (plan.board?.tried) {
        const { hits, used } = plan.board;
        const guessed = [30, 58, 80, 100][hits];
        career.record({ key: `asked-${n}`, title: `Guessing what the board would ask: ${hits} of 3`, area: finance ? "conduct" : "strategy", score: used || !hits ? guessed : guessed * 0.7, critical: 1, n, size: 1 });
        if (hits === 3 && used) career.moment(n, "good", "The board asked its three worst questions, and the CEO answered all three in your words.");
        crew.think(boss, used ? hits : -1);
      }
      const lift = (score - 55) / (score < 55 ? 40 : 14); // a poor answer is forgotten sooner than a good one
      for (const id of plan.present) if (id < people.length) {
        crew.think(people[id], lift);
        if (score >= 80 || score < 30) crew.learn(people[id], score >= 80 ? "They spoke up in the big meeting, and it was good." : "They were asked something in the big meeting and had little to say.", null, 0, false, score >= 80 ? 3 : -2);
      }
      if (plan.annual ? score >= 80 || score < 35 : score >= 88 || score < 25)
        buzz.stir({ key: `spoke-${n}`, text: `The apprentice was put on the spot in the ${plan.title.toLowerCase()}, and ${score > 50 ? "gave a very good answer" : silent ? "said nothing at all" : "made a poor show of it"}.`, heat: plan.annual ? 2 : 1, you: true });
      state.meetings.push({ n, title: plan.title, by: by.name, question: question.text, answer: silent ? "" : text.slice(0, 1600), score, reaction, ceo: question.ceo });
      if (plan.annual && score >= 85) career.moment(n, "good", `You answered ${by.name} in front of the whole board, and answered well.`);
      return { score, reaction, silent, ceo: question.ceo, strong: marked.written.strong, better: marked.written.better, failed: marked.failed };
    }

    /** Ask somebody in the meeting a question of your own. */
    async function question(plan, id, text) {
      const who = person(id);
      // Said to the CEO's face, with the whole room listening.
      const told = who === boss ? blindspot.overheard(text) : null;
      if (told) return { say: told.say, failed: null };
      const claude = ask();
      const dept = Object.keys(HEADS).find((key) => HEADS[key] === who.job.title);
      const view = stories[quarter() - 1].views[dept];
      if (claude) {
        try {
          const { text: say } = await claude([{ role: "user", content: `You are ${who.name}, ${who.job.title} of a small business software company, in the ${plan.title.toLowerCase()}. ${situation()}
Your nature: ${Nature.describe(who)}. It shows in how long you talk, how kindly, how nervously and how openly, and you never name it.${who.regard < -20 ? " You don't care for the apprentice, though you're in company." : who.regard > 25 ? " You're fond of the apprentice." : ""}
What has been said so far:
${plan.lines.map((line) => `${person(line.who).name}: ${line.text}`).join("\n")}
${view ? `Your own view on "${stories[quarter() - 1].title}": ${view}` : ""}
${id < people.length ? `${knowhow.brief(who).work}\n` : ""}What you know from your work:\n${id < people.length ? lore.known(who, 5).filter((f) => f.secret < 1).map((f) => `- ${f.text}`).join("\n") : "- Only what the board has been told."}

The ${ceo.job}'s apprentice asks you, in front of everyone: ${JSON.stringify(text.slice(0, 700))}
Answer as this person would, aloud: one to three short sentences, frank, specific and natural. If it isn't your subject, say whose it is. Don't invent figures. Reply with the words alone.` }], TALK);
          const said = clip(say, 420).replace(/^["\u201c](.*)["\u201d]$/, "$1");
          if (said) return { say: said, failed: null };
        } catch (error) {
          return { say: view || "Ask me that again after the meeting, would you?", failed: error?.code || "error" };
        }
      }
      return { say: view || "A good question. I'd need to look it up, and I'd rather not guess in here.", failed: "absent" };
    }

    const summary = (n) => {
      const recent = career.inQuarter(n);
      return recent.map((r) => `- ${r.title} (${AREAS[r.area]}${r.surprise ? ", against the clock" : ""}): ${r.skipped ? (r.excused ? "asked to be let off" : "never handed in") : `${Math.round(r.score)}/100`}`).join("\n");
    };

    /** After the meeting: the quarter's reckoning. Returns what the CEO decided. */
    async function closeQuarter() {
      const n = quarter();
      const ready = aftermath.prepare(state.month + 1, state.month + 3);
      analyst.settleAll();
      const outcome = career.closeQuarter(n, last());
      const annual = n % 4 === 0;
      const trail = career.state.trail.at(-1);
      const words = { n, annual, ...trail, promotion: outcome.promotion, warning: outcome.warning, fired: outcome.fired, title: career.title(), note: note(n, outcome), review: null };
      state.phase = "closing";
      if (outcome.fired) {
        state.phase = "fired";
        return words;
      }
      if (outcome.promotion) {
        const { title } = outcome.promotion;
        // A promotion is news. Friends are pleased; whoever wanted it themselves is not.
        for (const p of people) {
          crew.learn(p, `The ${ceo.job} has made them ${title}.`, null, 0, false, p.regard > 0 ? 1 : -1);
          const envy = p.job.rank === 2 ? (50 - p.traits.agreeableness) / 9 : p.job.rank === 1 ? (55 - p.traits.agreeableness) / 14 : -1.5;
          crew.think(p, Math.max(-5, Math.min(4, p.regard / 14 - Math.max(0, envy))));
        }
        lore.add({ m: state.month, text: `The apprentice has been made ${title}.`, knowers: people });
        parley.promoted(n);
        buzz.stir({ key: `promoted-${n}`, text: `The apprentice has been made ${title}. Some think that it's deserved, and some think that it's early.`, heat: 3, you: true });
      }
      if (outcome.warning) buzz.stir({ key: `warned-${n}`, text: `The apprentice has had a formal warning from the ${ceo.job}, for leaving most of the quarter's work undone.`, heat: 2, you: true });
      if (annual) {
        // Their own rules first, since the review may lean on them.
        const check = await lessons.yearly(n / 4, state);
        words.review = await review(n, check);
        sitdown.begin(words, check);
      }
      else await aside(n);
      await ready;
      return words;
    }

    function note(n, { promotion, warning, fired }) {
      const d = roll(`note-${n}`);
      const { average, skipped, done } = career.state.trail.at(-1);
      const trend = average - (career.state.trail.at(-2)?.average ?? average);
      if (fired) return "I've warned you twice about leaving the work undone. I don't mind mistakes. I've made all of mine in public. But I can't teach somebody who isn't there. Please clear your desk today. I'm sorry that it ended this way, and I think you could have done it.";
      if (warning) return `This is a formal warning, and I don't enjoy writing it. Most of this quarter's work never reached me. If something's wrong, tell me and we'll sort it out. If you'd rather not be here, tell me that too. ${career.state.warnings.length > 1 ? "It's the second time. There won't be a third." : "What I can't work with is silence."}`;
      if (promotion && finance && career.state.level > 1) return `I wrote this one by hand first, and then found that I couldn't read it. From today you're ${promotion.title}, at $${promotion.pay}K a year. When I'm not here, you're me. So the work changes again. There's less of it, and most of it only comes round once: a loan, an investor, a company that wants to be bought. I can't check it all for you, because I'm no longer sure that I'd see more than you do. You'll be tempted to know everything. Don't. Know who knows, and ask them before they need to be asked. We'll still talk, once a quarter. I'd miss it.`;
      if (promotion && finance) return `I've been going back through your year, looking for a reason to wait. I couldn't find one. From today you're ${promotion.title}, at $${promotion.pay}K a year. Up to now, I've asked you what happened. From now on, I'll be asking you what's going to. You'll also have to get other people to give you their numbers on time, and it's harder than any spreadsheet. We'll go on talking, only less often. You'll find that you've begun to do my half of the conversation yourself.`;
      if (promotion) return career.state.level === 1
        ? `I've been putting this off, as I wanted to be sure that it wasn't just a good month. It isn't. From today you're ${promotion.title}, at $${promotion.pay}K a year. What changes: I'll ask you things that I've been keeping to myself, and I'll sometimes send you where I'd have gone. What doesn't: I still read everything. Some people will be pleased for you. Notice who isn't, and be kind to them. They've been here longer.`
        : `When I go home at night, I've stopped wondering whether you'll have it done. That's rarer than talent. As of today you're ${promotion.title}, at $${promotion.pay}K. People will now be nice to you for the wrong reasons, and you'll hear less of the truth. Make a habit of going to look for it. You know how. You've been doing it.`;
      const tone = average >= 80 ? ["A strong quarter. I'm asking you for more because you can do it.", "You've made my life easier these three months. I notice such things.", "I've begun to read your notes before I read the " + (finance ? "controller" : "CFO") + "'s. Don't tell them."] : average >= 64 ? ["A decent quarter. The best of it was very good.", "You're becoming useful. That's a compliment.", "Solid. Now I want to see you be sure of something, and right."] : average >= 45 ? ["An uneven quarter. You see the problem quickly, and then you stop.", "Some of it landed. What didn't was mostly hurried.", "There's a good quarter hidden inside this one."] : ["A hard quarter. It's all right to struggle. Tell me where.", "Not your best three months. Let's not pretend. Let's look at why.", "You're missing more than you're hitting. Ask more questions. People like being asked."];
      const move = trend > 8 && n > 1 ? " You're better than you were three months ago, and it shows." : trend < -8 && n > 1 ? " You've done better than this before, so I know that you can." : "";
      const gaps = skipped && done ? ` ${skipped === 1 ? "One thing" : `${skipped} things`} never reached me. I'd rather have a bad answer than none.` : "";
      const weak = career.skills().filter((s) => s.count >= 2).sort((a, b) => a.average - b.average)[0];
      const advice = weak && weak.average < 62 ? ` If I were you I'd spend some time on ${weak.name.toLowerCase()}.` : "";
      // Their own words are fair game, about every other quarter.
      const quoted = n % 4 && d.chance(0.5) ? lessons.remark(n, state) : null;
      return `${d.pick(tone)}${move}${gaps}${quoted ? ` ${quoted}` : advice}`;
    }

    /** What the player is like to work with, for reviews and the verdict: from those who know. */
    function voices(count = 5) {
      const heads = Object.keys(HEADS).map(headOf);
      const others = people.filter((p) => !heads.includes(p) && p !== boss && p.job.rank < 4 && !p.remote && (p.lastTalk || Math.abs(p.regard) > 14)).sort((a, b) => Math.abs(b.regard) - Math.abs(a.regard));
      const top = finance ? people.filter((p) => p.job.rank === 4) : [];
      return [...heads.filter((p) => p !== boss), ...top, ...others].slice(0, count).map((p) => ({ id: p.id, name: p.name, title: p.job.title, regard: Math.round(p.regard), known: crew.known(p).slice(-4).map((f) => f.text), say: assessment(p) }));
    }

    /** What they say of the player, and now and then what they'd say of anybody. */
    function assessment(p) {
      const d = roll(`aside-${p.id}-${quarter()}`);
      const more = p.regard > -12 && (p.lastTalk || crew.known(p).length > 1) && d.chance(0.5) ? Nature.aside(p, d) : null;
      return [opinionOf(p), more].filter(Boolean).join(" ");
    }
    function opinionOf(p) {
      const d = roll(`voice-${p.id}-${quarter()}`);
      const met = Boolean(p.lastTalk) || crew.known(p).length > 1;
      const blunt = p.traits.agreeableness < 45;
      if (!met && Math.abs(p.regard) < 12) return d.pick(["We've hardly spoken, so I'd rather not judge. They might have come by.", "I know the face. I couldn't tell you more, and that tells you something.", "Polite enough in the corridor. I've never been asked anything by them."]);
      if (!p.lastTalk && p.regard < -12) return d.pick(["I only know them from meetings. They've never once come to ask me anything.", "All I've had is what I've heard, and it wasn't much good. They could have come and changed my mind."]);
      if (p.regard > 40) return d.pick(["I'd have them on my team tomorrow. They ask before they need something.", "They listen. Do you know how rare that is up here?", "I told them things I hadn't told the CEO. They handled it properly."]);
      if (p.regard > 14) return d.pick(["Good company, and they do the reading.", "I like them. They could speak up sooner.", "They came and asked when they could have guessed. I respect that."]);
      if (p.regard > -12) return blunt ? d.pick(["Fine. Not much to say either way.", "They're all right. Everyone's all right."]) : d.pick(["Perfectly pleasant. I'd like to know them better.", "They're finding their feet."]);
      if (p.regard > -40) return d.pick(["There's a way of asking for things, and they haven't found it.", "Clever, perhaps. Not easy.", "I've the feeling that they only talk to people who are useful."]);
      return blunt ? "I don't care to work with them. You can write that down." : "I'd rather that they dealt with someone else. I've tried.";
    }

    /** How their "90% sure" has turned out, for whoever writes about them. */
    const surely = () => calibration(finished());
    function sureness() {
      const { count, said, right } = surely();
      return count > 3 ? `Asked how sure they were ${count} times, they said ${said}% on average and were right ${right}% of the time.\n` : "";
    }

    /** The yearly review. Claude writes it from the record; without Claude the record speaks. */
    async function review(n, check = null) {
      const year = career.state.results.filter((r) => r.n > n - 4);
      const skills = career.skills().filter((s) => s.count);
      const best = skills.slice().sort((a, b) => b.average - a.average);
      const heard = voices(6);
      const plain = {
        overall: career.state.trail.at(-1).average >= 75 ? "Exceeds what I'd expect" : career.state.trust > 48 ? "Meets what I'd expect" : "Not there yet",
        summary: `You handed in ${year.filter((r) => !r.skipped).length} pieces of work this year, and they averaged ${Math.round(year.filter((r) => !r.skipped).reduce((s, r) => s + r.score, 0) / (year.filter((r) => !r.skipped).length || 1))} out of 100.`,
        strengths: best.slice(0, 2).map((s) => `${s.name}: ${s.average} on average, over ${s.count} pieces of work.`),
        improve: best.slice(-2).reverse().map((s) => `${s.name}: ${s.average} on average. This is where the next step is.`),
        people: heard[0].say, goal: `Next year, bring ${best.at(-1)?.name.toLowerCase() ?? "one weak spot"} above ${Math.min(90, (best.at(-1)?.average ?? 50) + 12)}.`, by: "record",
      };
      if (surely().count > 3 && Math.abs(surely().gap) > 12) plain.improve.push(surely().say);
      const claude = ask();
      if (claude) {
        try {
          const lines = year.map((r) => {
            const w = state.work[r.key]?.result?.written;
            return `- ${r.title} (${AREAS[r.area]}): ${r.skipped ? "not handed in" : Math.round(r.score)}${w?.strong ? `; good: ${w.strong}` : ""}${w?.better ? `; to improve: ${w.better}` : ""}`;
          }).join("\n");
          const { text } = await claude([{ role: "user", content: `You are ${boss.name}, ${boss.job.title} of a small business software company, writing the yearly review of your apprentice (${career.title()}). You are ${blindspot.voice()}. ${situation()}

THEIR YEAR, marked out of 100
${lines}
Average by subject so far: ${skills.map((s) => `${s.name} ${s.average}`).join(", ")}.
${sureness()}Your trust in them: ${career.state.trust > 75 ? "high" : career.state.trust > 55 ? "growing" : career.state.trust > 38 ? "cautious" : "low"}.

${check ? `THE RULES THEY WROTE FOR THEMSELVES A YEAR AGO, and how they kept them (you'll read these out separately)\n${check.list.map((r) => `- "${r.text}": ${r.why}`).join("\n")}\n` : ""}
WHAT COLLEAGUES SAY
${heard.map((v) => `- ${v.name}, ${v.title}: "${v.say}"${v.known.length ? ` (knows: ${v.known.join(" ")})` : ""}`).join("\n")}

Write an honest, specific and useful review. Refer to actual pieces of work by name. Look for the pattern behind the marks, such as good instincts with weak sums, or sound sums and no conclusion. Separate the technical from the way they deal with people. No flattery, no lists of virtues, no management jargon.
Answer with one line of JSON and nothing else:
{"overall": "a rating in three to six plain words", "summary": "three or four sentences, to them, in your voice", "strengths": ["two or three, each one sentence with an example"], "improve": ["two or three, each one sentence with an example and what to do instead"], "people": "one or two sentences on how they come across to others", "goal": "one concrete goal for next year"}` }], THINK);
          const data = read(text);
          const many = (list) => (Array.isArray(list) ? list.map((item) => clip(item, 320)).filter(Boolean).slice(0, 3) : []);
          if (clip(data.summary, 900)) Object.assign(plain, { overall: clip(data.overall, 80) || plain.overall, summary: clip(data.summary, 900), strengths: many(data.strengths), improve: many(data.improve), people: clip(data.people, 400), goal: clip(data.goal, 300), by: "claude" });
        } catch {
          // The record speaks for itself.
        }
      }
      career.state.reviews.push({ n, ...plain, voices: heard.slice(0, 3).map(({ name, title, say }) => ({ name, title, say })) });
      return career.state.reviews.at(-1);
    }

    /**
     * What the CEO does about you when you aren't in the room: tells somebody, or now and then
     * thinks up something of their own, mostly from what you've said. It never touches the company.
     */
    async function aside(n) {
      const claude = ask();
      if (!claude || n > ledger.months / 3 - 2) return;
      const twisty = pace.yearly && Object.keys(state.twists).length < (finance ? 2 : 3) && n > (finance ? 3 : 1) && roll(`twist-${n}`).chance(finance ? 0.2 : 0.3);
      const areas = finance ? ["books", "costs", "cash", "capital", "conduct"] : ["finance", "strategy", "market", "people", "management", "law", "operations", "communication"];
      const said = (boss.lastTalk || []).join("\n");
      const chosen = state.order.filter((key) => ledger.quarterOf(state.work[key].given) === n).map((key) => state.work[key]?.answer?.text).filter(Boolean).slice(-3).map((text) => `- ${text.slice(0, 220)}`).join("\n");
      try {
        const { text } = await claude([{ role: "user", content: `You are ${boss.name}, ${boss.job.title} of a small business software company. You are ${blindspot.voice()}. ${situation()}
Your apprentice's quarter:
${summary(n)}
Some of what they wrote:
${chosen || "- Nothing."}
${said ? `Your last chat with them:\n${said}` : ""}
Decide privately what to do about them. You may mention them to one or two of these people: ${Object.keys(HEADS).filter((dept) => headOf(dept) !== boss).map((dept) => `${headOf(dept).name} (${HEADS[dept]})`).join(", ")}. Only if there's something worth saying.
${twisty ? "This time also think up one small assignment of your own that nobody would expect, growing out of something they wrote or said, or a gap you noticed. It must be answerable in writing from the office, without inventing figures or changing what the company does. If nothing suggests itself, use null." : "Set \"twist\" to null."}
Answer with one line of JSON and nothing else:
{"tell": [{"name": "who", "what": "what you say about the apprentice, third person, one sentence", "warm": -3 to 3}], "twist": null or {"title": "three to six words", "brief": "two to four sentences to them, in your voice", "looks": ["three things a good answer would show, each under eight words"], "view": "what you'd think a good answer is, two sentences", "area": "one of ${areas.map((id) => (finance ? `${id} (${AREAS[id].toLowerCase()})` : id)).join(", ")}"}}` }], TALK);
        const data = read(text);
        for (const { name, what, warm } of (Array.isArray(data.tell) ? data.tell : []).slice(0, 2)) {
          const p = Object.keys(HEADS).map(headOf).find((q) => typeof name === "string" && name.includes(q.last));
          if (!p || !clip(what, 200)) continue;
          crew.learn(p, clip(what, 200), boss);
          crew.think(p, Math.max(-3, Math.min(3, Number(warm) || 0)));
        }
        const t = twisty && data.twist;
        if (t && clip(t.brief, 900) && areas.includes(t.area)) {
          const id = `t${n}`;
          state.twists[id] = { title: clip(t.title, 60) || "Something of my own", brief: clip(t.brief, 900), looks: (Array.isArray(t.looks) ? t.looks : []).map((l) => clip(l, 70).replace(/\|/g, "/")).filter(Boolean).slice(0, 4), ceo: clip(t.view, 600), area: t.area, write: "Your answer.", teach: [], size: 2, critical: 2 };
          give({ kind: "twist", id }, Math.min(ledger.months - 1, n * 3 + 2));
        }
      } catch {
        // They kept it to themselves.
      }
    }

    /** The conversation about leaving has been had. It may be the end: see sidelined.js. */
    function leave(id) {
      const out = sidelined.decide(id);
      if (out.over) {
        state.phase = "fired";
        state.parting = { terms: out.terms, reason: out.reason };
      }
      return out;
    }

    /** The player has had enough. It ends the run where it stands, as being fired does. */
    function resign() {
      if (!state.month || ["over", "fired", "resigned"].includes(state.phase)) return false;
      state.phase = "resigned";
      career.moment(quarter(), "note", `You resigned, in ${ledger.nameOf(state.month)}.`);
      return true;
    }

    /** On to the next month, or to the end. */
    function goOn() {
      if (["fired", "resigned"].includes(state.phase)) return null;
      if (last()) {
        state.phase = "over";
        return null;
      }
      state.phase = "work";
      crew.newRound();
      return openMonth();
    }

    /** Everything worth keeping, as plain data. */
    function save() {
      const id = (p) => p?.id ?? null;
      return structuredClone({
        ...state,
        minds: people.map((p) => ({ regard: p.regard, hunch: p.hunch ?? null, lastTalk: p.lastTalk ?? null, memory: p.memory ?? null, known: crew.known(p).map((f) => ({ text: f.text, from: id(f.from), hops: f.hops, grave: f.grave, sting: f.sting })) })),
        cases: crew.cases.map((c) => ({ ...c, by: id(c.by), buriedBy: id(c.buriedBy), heard: c.heard.map(id) })),
      });
    }

    if (saved?.minds) {
      saved.minds.forEach((mind, n) => {
        const p = people[n];
        Object.assign(p, { regard: mind.regard, hunch: mind.hunch, lastTalk: mind.lastTalk, memory: mind.memory ?? null });
        const known = crew.known(p);
        known.splice(0, known.length, ...mind.known.map((f) => ({ ...f, from: f.from === null ? null : people[f.from] })));
      });
      crew.cases.push(...(saved.cases || []).map((c) => ({ ...c, by: people[c.by], buriedBy: people[c.buriedBy] ?? null, heard: c.heard.map((n) => people[n]) })));
      delete state.minds;
      delete state.cases;
    }
    if (state.month) company.showMonth(state.month);
    if (state.month) wallet?.open(state.month); // games from before there was one are caught up

    // A game from before lessons came back has some to bring back already.
    if (saved && !Object.keys(recall.ideas).length) for (const w of finished()) {
      if (!w.result || w.status !== "done") continue;
      const said = w.result.plain ?? w.result.raw ?? w.result.score;
      if (Number.isFinite(said)) learn(w, said, ledger.quarterOf(w.done ?? w.given));
    }

    /**
     * The Oracle hears of the rest of what the player says and does. Each of these is left to do
     * its work, and then told to the journal: `tell` returns what to note, or nothing.
     */
    function remembered(owner, name, tell) {
      const act = owner?.[name];
      if (!act) return;
      owner[name] = (...args) => {
        const before = tell.before?.(...args);
        const out = act(...args);
        const keep = (result) => {
          const entry = result ? tell(result, args, before) : null;
          if (entry) journal.note(entry);
          return result;
        };
        return typeof out?.then === "function" ? out.then(keep) : keep(out);
      };
    }
    const you = (text) => ({ by: "you", text: String(text ?? "").slice(0, 600) });
    const them = (text) => ({ by: "them", text: String(text ?? "").slice(0, 600) });
    const written = (key, out, [, text]) => ({ title: `Writing back to ${boss.name} about "${state.work[key]?.title ?? task(key)?.title}"`, who: boss, lines: [you(text), them(out.say)] });
    const about = {
      outside: Object.assign((out, [item, given], scene) => ({ title: scene?.title ?? "A caller or a visitor", who: null, lines: [...(scene?.ask ? [them(scene.ask.text)] : []), you(given.own?.text ?? (given.text || out.given))], seen: [out.remark || out.why, `It was marked ${Math.round(out.score)} out of 100.`].filter(Boolean) }), { before: (item) => outside.scene?.(item) }),
    };
    remembered(outside, "answer", about.outside);
    remembered(outside, "reply", (said, [, choice, own]) => ({ title: "Telling the CEO about something in the trade press", who: boss, lines: [you(own?.text ?? choice), them(said)] }));
    remembered(intent, "question", (out, args) => written(args[0], out, args));
    remembered(waiting, "chase", (out, [key, how]) => ({ title: `Chasing a figure for "${state.work[key]?.title}"`, lines: [them(out.say)], seen: [{ nudge: "The player sent a friendly reminder.", why: "The player said what it was for, and when it was needed.", boss: "The player asked again and copied in the boss." }[how]] }));
    remembered(inbox, "reply", (back, [id]) => {
      const item = state.mail.find((x) => x.id === id);
      return { title: `Answering the email "${item?.subject}"`, lines: [them(item?.text), you(item?.reply?.text)], seen: [`What came of it: ${back}`] };
    });
    remembered(sidelined, "answer", (out, [n, , text]) => ({ title: "Asked to help ease somebody out", lines: [you(text)], seen: [state.sidelined.cases?.[n]?.result?.told ?? ""].filter(Boolean) }));
    remembered(sidelined, "respond", (said, [, id, own]) => ({ title: "A message that may have meant something", lines: [you(own?.text ?? id)], seen: [`What came of it: ${said}`] }));
    remembered(ambitions, "raise", (out, [dept, way]) => ({ title: `Raising what you suspect about ${headOf(dept).name}`, lines: [], seen: [`The player took it up (${way}).`, `${out.title}. ${out.text}`] }));
    remembered(reading, "answer", (out, [, given]) => ({ title: "Telling the CEO, in private, what you saw in a meeting", who: boss, lines: [given.pass ? you("(passed)") : you(given.text), them(out.say)] }));
    remembered(sitdown, "reply", (out, [text]) => ({ title: "Your annual review, face to face", who: boss, lines: [you(text), ...(out.say ? [them(out.say)] : [])] }));

    const asks = { askAbout, question };
    remembered(asks, "askAbout", (out, args) => written(args[0], out, args));
    remembered(asks, "question", (out, [plan, id, text]) => ({ title: `Asking ${person(id).name} in the ${plan.title.toLowerCase()}`, who: person(id), lines: [you(text), them(out.say)] }));
    const { askAbout: heardAbout, question: heardQuestion } = asks;

    const self = {
      dealings, finance, sealed, knowhow, redo, reveal, mayRedo: (key) => sealed(key) && state.phase === "work" && state.work[key].done === state.month,
      almanac, routines, smalltalk, wrote, wallet,
      recall, learn, master, hint: (key) => hintFor(state.work[key]?.help, task(key)), primer,
      hard, chairing, podium, followup, own, blindspot, lessons, sitdown, analyst, trail, trouble, knower, surely, sureness, crises, sidelined, reading, numbers, turnover, happenings, disaster, leave, resign, ambitions, aftermath, inbox, outside, exit,
      /** Those who aren't in the office but have faces: customers, a supplier, the analyst, and whoever comes to negotiate. The order is that of their ids, so before there's an analyst somebody keeps the place. */
      outsiders: () => [...hard.outsiders, analyst.me() ?? hard.outsiders[0], ...parley.folk, ...outside.folk],
      state, seed, pace, ask, journal, pacing, buzz, askedQuill, ledger, career, ceo, boss, directors, lore, crew, books, person, headOf, holder, voices, summary, situation,
      parley, papers, reportOf, who, task, open, all, finished, submit, negotiate, askAbout: heardAbout, topics, hear, tipFrom, tipped, tick, surprise, report, unfinished, endMonth,
      meeting, speak, question: heardQuestion, closeQuarter, goOn, save, post, eventsIn, quarter, last, stories,
      intent, waiting, interruptions, clashes, lapses, tokens, offices, occasions, clear, apps, guise,
      /** What has come in since the last time of asking, in words. */
      arrivals: () => arrivals.splice(0),
      /** Time at the computer, when somebody may come by. Returns "comes", "goes" or null. */
      disturb: (dt) => interruptions.tick(dt, state.phase === "work" && !state.surprise && !crises.active()),
      begin: () => openMonth(),
      unread: () => inbox.unread(),
    };
    return self;
  }

  Object.assign(globalThis, { createRun, HEADS });
}
