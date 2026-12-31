// Managing somebody out, from both ends. Once or twice in a run a head of department wants
// somebody gone and asks the player to help without saying why. And, rarely, it's the player
// who is being eased out: after a long slump, or because a rival has the CEO's ear. The
// signs come first. Everybody gets one or two that mean nothing, so a single one proves nothing.
{
  const clamp = (x, low, high) => Math.max(low, Math.min(high, x));
  const mean = (list) => (list.length ? list.reduce((a, b) => a + b, 0) / list.length : 0);
  const LONGEST = 9; // months from the first sign to the end of it, one way or the other

  /** `run` is what a playthrough lends it: see run.js. `state` is plain data in the saved game. */
  function createSidelined(state, run) {
    Object.assign(state, { cases: [], used: [], self: null, was: false, signs: [], ends: [], ...state });
    const { crew, boss } = run;
    const { people } = crew;
    const head = (dept) => run.headOf(dept);
    const heads = () => ["cfo", "coo", "sales", "hr"].map(head);
    const nobody = { name: "Somebody who has left", first: "They" };

    // ---- doing it to somebody else

    const easing = (item) => EASINGS.find((e) => e.id === item.id);
    /** The people in it, by the parts they play. Names are kept, since any of them may leave. */
    const partsOf = (item) => Object.fromEntries(Object.entries(item.cast).map(([part, who]) => [part, { ...who, id: who.id }]));
    const keepName = (p) => ({ id: p.id, name: p.name, first: p.first, title: p.job.title });
    const still = (who) => people[who.id]?.name === who.name;

    /** Is it this month's turn? A head, one of theirs, and a reason. */
    function plan(m) {
      if (!run.pacing.has("sidelining", m)) return null;
      const d = run.roll(`ease-${m}`);
      const pairs = heads().flatMap((a) => people.filter((b) => b.job.dept === a.job.dept && b.job.rank < 3 && !b.remote).map((b) => ({ a, b })));
      const open = pairs.flatMap(({ a, b }) => EASINGS.filter((e) => !state.used.includes(e.id)).map((e) => ({ a, b, e, weight: e.weight(a, b, crew) * (crew.isEnemy(a, b) ? 1.5 : 1) * (crew.isAlly(a, b) ? 0.3 : 1) * (run.seen.includes(`&${e.id}`) ? 0.3 : 1) })));
      // The reason first, so that a common one doesn't crowd out the rest.
      const e = d.weighted(EASINGS.filter((x) => open.some((o) => o.e === x)), (x) => Math.max(...open.filter((o) => o.e === x).map((o) => o.weight)) * (run.seen.includes(`&${x.id}`) ? 0.3 : 1));
      const chosen = e && d.weighted(open.filter((o) => o.e === e), (o) => o.weight ** 2);
      const hr = people.find((p) => p.job.title === "HR Lead");
      const beside = chosen && d.weighted(people.filter((p) => p.job.dept === chosen.b.job.dept && p.job.rank < 3 && !p.remote && p !== chosen.b && p !== hr), (p) => (p.job.team === chosen.b.job.team ? 3 : 1) * (crew.isAlly(p, chosen.b) || crew.isEnemy(p, chosen.b) ? 2 : 1));
      if (!chosen || !beside || chosen.b === hr) {
        run.pacing.drop("sidelining", m);
        return null;
      }
      state.used.push(e.id);
      const item = {
        n: state.cases.length, id: e.id, m, due: m % 3 ? m + 1 : m, status: "open", notes: [], pick: null, text: "", result: null, ask: d.int(0, EASING_ASKS.length - 1), order: d.shuffle([0, 1, 2, 3]),
        likes: crew.isAlly(beside, chosen.b) || !crew.isEnemy(beside, chosen.b), cast: { a: keepName(chosen.a), b: keepName(chosen.b), h: keepName(hr), w: keepName(beside) },
      };
      state.cases.push(item);
      run.post({ from: chosen.a.id, subject: "A quiet word", kind: "ease", ease: item.n, text: `${EASING_ASKS[item.ask](partsOf(item))}\n\n${chosen.a.first}` });
      return item;
    }
    const waiting = () => state.cases.filter((c) => c.status === "open");

    /** What it looks like on the page. */
    function view(item) {
      const r = partsOf(item);
      const e = easing(item);
      const courses = EASING_COURSES.map(([id, text, why], n) => ({ n, id, text: text(r), why }));
      return {
        ...item, title: `A favour for ${r.a.name}`, letter: EASING_ASKS[item.ask](r), courses: item.order.map((n) => courses[n]), chosen: item.pick === null ? null : courses[item.pick],
        who: [[r.b, "It's about them"], [r.h, "Keeps the files"], [r.w, `Works beside ${r.b.first}`]].map(([p, note]) => ({ ...p, note, here: still(p), told: item.notes.some((x) => x.who === p.id) })),
        truth: item.status === "over" ? e.truth(r) : null, best: item.status === "over" ? courses[e.courses.indexOf(3)] : null,
        marks: item.status === "over" ? courses.map((c) => ({ ...c, points: e.courses[c.n] })) : null,
      };
    }

    const wordsOf = (item, part) => {
      const [e, r] = [easing(item), partsOf(item)];
      return part === "b" ? e.mine(r) : part === "h" ? e.file(r) : e.beside(r, item.likes);
    };
    /** What this person would tell the player: see topics() in run.js. */
    const topics = (p) => waiting().flatMap((item) => ["b", "h", "w"].filter((part) => item.cast[part].id === p.id && still(item.cast[part]) && !item.notes.some((x) => x.who === p.id)).map((part) => {
      // Nobody opens up to someone they can't stand.
      const cold = p.regard < -25;
      return { key: `ease:${item.n}:${part}`, title: part === "b" ? "How things are going for you here" : `How things are going for ${item.cast.b.name}`, text: cold ? null : wordsOf(item, part), cold, heard: false };
    }));
    /** They've told the player. It's kept as evidence. */
    function hear(key, p, say) {
      const [, n, part] = key.split(":");
      const item = state.cases[n];
      if (!item || item.notes.some((x) => x.who === p.id)) return false;
      item.notes.push({ who: p.id, part, name: p.name, title: p.job.title, say, text: wordsOf(item, part) });
      return true;
    }

    /** The player answers the head. `pick` is a course, by its place in the library. */
    async function answer(n, pick, text) {
      const item = state.cases[n];
      if (!item || item.status !== "open" || item.busy || !EASING_COURSES[pick]) return null;
      const [e, r] = [easing(item), partsOf(item)];
      item.busy = true;
      const task = {
        title: `A favour for ${r.a.name}`, area: e.area,
        brief: `${r.a.name}, a head of department, wrote privately to your apprentice, asking for help in easing out ${r.b.name} (${r.b.title}): "${EASING_ASKS[item.ask](r)}"\nThe apprentice answered in their own words, and it comes closest to this course: ${EASING_COURSES[pick][1](r)}.`,
        write: "What they wrote, and why they chose it. There's a sound case for more than one course here, so judge how well it's thought through and how well it's put, and not whether you'd have done the same.",
        looks: ["what's really behind the request|because|reason|why|motive|behind|real", "what it costs the person|fair|told|know|chance|them", "what it costs the player|risk|trust|enemy|favour|power|name|between", "what could go wrong later|law|record|writing|later|find out|court|others"],
        ceo: `${e.truth(r)} What matters to me is whether they'd found that out before they chose, and whether they saw what each course would cost, and whom.`,
      };
      let marked;
      try {
        marked = await run.judge({ task, x: {}, answer: { text: String(text ?? "") }, ask: run.ask(), ceo: run.ceo, name: boss.name, situation: `${run.situation()} They'd spoken about it first to: ${item.notes.map((x) => `${x.name} (${x.title}), who said "${x.text}"`).join("; ") || "nobody"}. In your remark, don't tell them what was behind it. They'll find out.` });
      } finally {
        item.busy = false;
      }
      Object.assign(item, { status: "sent", pick, text: String(text ?? "").slice(0, 1600), written: marked.written, failed: marked.failed, sent: run.month(), ends: Math.min(59, run.month() + 2 + (n % 2)) });
      // What the head makes of it is plain at once. What it leads to isn't.
      const a = people[r.a.id];
      if (still(r.a)) crew.think(a, { along: 16, honest: -3, warn: 0, higher: -20 }[EASING_COURSES[pick][0]]);
      if (still(r.b)) crew.think(people[r.b.id], { along: -9, honest: 3, warn: 14, higher: 5 }[EASING_COURSES[pick][0]]);
      // Somebody who can't keep a secret doesn't.
      if (EASING_COURSES[pick][0] === "warn" && still(r.b)) {
        const b = people[r.b.id];
        item.leaked = run.roll(`ease-leak-${item.m}`).chance(clamp((b.traits.gossip + b.traits.neuroticism - b.traits.integrity) / 170 + 0.12, 0.05, 0.75));
        if (item.leaked && still(r.a)) crew.think(a, -18);
      }
      const reply = {
        along: "Good. I knew that I could count on you. We didn't have this conversation.", honest: "HR? Goals? I'd hoped for something with less paper in it. Very well. If we must.",
        warn: "I haven't had an answer from you. I'll take it that you're thinking about it.", higher: "I see that you've been to see the CEO. I thought we understood each other. My mistake.",
      }[EASING_COURSES[pick][0]];
      run.post({ from: r.a.id, subject: "Re: A quiet word", kind: "note", text: item.leaked ? `${r.b.first} came to see me this morning, and seemed remarkably well informed. I wonder how that can be.\n\n${r.a.first}` : `${reply}\n\n${r.a.first}` });
      return { reply, remark: marked.written.remark };
    }

    /** Months later, it ends somehow. Returns the ids of those who go. */
    function endings(m, force = false) {
      const gone = [];
      for (const item of waiting()) if (item.due < m) ignore(item);
      for (const item of state.cases) {
        if (item.status !== "sent" || (item.ends > m && !force)) continue;
        const [e, r] = [easing(item), partsOf(item)];
        const course = EASING_COURSES[item.pick][0];
        const d = run.roll(`ease-end-${item.m}`);
        const present = still(r.b);
        const [told, leaves] = present ? e.ends[course](r, d) : [`${r.b.name} had left before it came to anything. That settles it, in a way, and nobody's any wiser.`, false];
        item.status = "over";
        const points = e.courses[item.pick] / 3;
        const legwork = Math.min(1, item.notes.length / 2);
        const score = Math.round(100 * (0.42 * points + 0.4 * (item.written.score / 100) + 0.18 * legwork));
        const n = run.quarter();
        item.result = { score, told, leaves, n };
        run.learnTerms(["Managing out", { threat: "Performance improvement plan", dodging: "Due process", grievance: "Retaliation", clash: "Performance improvement plan" }[e.id]]);
        run.career.record({ key: `ease-${item.m}`, title: `A favour for ${r.a.name}`, area: e.area, score, critical: 2, n, size: 1 });
        run.post({ from: boss.id, subject: `About ${r.b.name}`, kind: "ease", ease: item.n, text: `You had a hand in this, so you should know how it ended.\n\n${told}\n\n${boss.first}` });
        run.journal.incident({ kind: "easing", who: null, grave: points < 0.4 && leaves ? 1 : 0, text: `${r.a.name} asked you to help ease out ${r.b.name}. ${EASING_COURSES[item.pick][1](r)}: that's what you did. ${told}` });
        if (leaves) {
          gone.push(r.b.id);
          if (course === "along") for (const p of people) if (p.job.dept === people[r.b.id].job.dept && p.id !== r.a.id && p !== people[r.b.id]) crew.think(p, crew.isAlly(p, people[r.b.id]) ? -9 : -2.5);
          run.buzz.stir({ key: `ease-${item.m}`, text: course === "along" ? `${r.b.name} was eased out, and people say that the apprentice had a hand in it.` : `${r.b.name} has gone, and it's an open secret that ${r.a.name} wanted it.`, heat: 2, you: course === "along", about: [r.a.id] });
        }
        if (score >= 78) run.career.moment(n, "good", `You were asked to help ease somebody out, and found out why before you answered.`);
      }
      return gone;
    }
    /** No answer is an answer too, and the head reads it as they like. */
    function ignore(item) {
      item.status = "missed";
      const { a } = item.cast;
      if (still(a)) crew.think(people[a.id], -6);
      run.career.skip({ key: `ease-${item.m}`, title: `A favour for ${a.name}`, area: easing(item).area, critical: 1, n: run.quarter(), size: 1 });
    }

    // ---- having it done to you

    const recent = (count = 9) => mean(run.career.state.results.filter((r) => !r.excused).slice(-count).map((r) => r.score));
    /** What the place makes of the player, weighted by who's saying it. */
    const impression = () => mean(people.flatMap((p) => Array(p.job.rank).fill(p.regard)));
    const friends = () => heads().filter((p) => p.regard > 18).length;

    /** Whether it could begin now, why, and how likely that is this quarter. */
    function danger(n) {
      if (state.was || state.self || n < 6 || n > 17) return null;
      const { trust, level } = run.career.state;
      if (trust < 40 && recent() < 52 && impression() < 4) return { cause: "slump", chance: clamp(0.05 + (40 - trust) / 260 - impression() / 160, 0.04, 0.12) };
      // Nobody troubles to get rid of someone who's no threat.
      const rival = heads().filter((p) => p.regard < -16 && p.traits.integrity < 55).sort((a, b) => a.regard - b.regard)[0];
      if (rival && trust < 72 && (recent() > 66 || level > 0) && boss.regard < 45) return { cause: "rival", by: rival.id, chance: clamp(0.06 - rival.regard / 320 + (crew.isAlly(rival, boss) ? 0.1 : 0) - friends() * 0.05, 0.02, 0.35) };
      return null;
    }

    const cast = () => ({ boss, other: heads().sort((a, b) => b.regard - a.regard)[0] });
    function sign(d, m, real) {
      const used = state.signs.map((s) => s.id);
      const pick = d.pick(SIGNS.filter((s) => !used.includes(s.id)).concat(used.length >= SIGNS.length ? SIGNS : []));
      let r = cast();
      if (pick.take) {
        const moved = real ? run.take(r.other) : null;
        if (moved) r = { ...r, moved };
      }
      const from = pick.by === "boss" ? boss : head(pick.by);
      const item = { k: state.signs.length, id: pick.id, m, from: from.id, real, reply: null, moved: r.moved ?? null };
      state.signs.push(item);
      run.post({ from: from.id, subject: pick.subject, kind: "sign", sign: item.k, text: pick.text(r) });
      return item;
    }

    /** Each month: another sign, some thaw or frost, and perhaps the end of it. */
    function month(m, n, starts) {
      const d = run.roll(`cold-${m}`);
      const risk = starts ? danger(n) : null;
      if (risk && d.chance(risk.chance) && run.pacing.inQuarter(n).length < 2) {
        state.was = true;
        state.self = { cause: risk.cause, by: risk.by ?? boss.id, name: run.person(risk.by ?? boss.id).name, m0: m, heat: 3.4, notes: 0, seen: [], stage: "signs" };
        run.pacing.book("sidelined", m);
      }
      const { self } = state;
      if (!self) {
        // Everybody has a month in which it looks as if they're being frozen out.
        if (m > 7 && m < 57 && state.signs.filter((s) => !s.real).length < 3 && d.chance(0.055)) sign(d, m, false);
        return null;
      }
      if (self.stage !== "signs") return null;
      const age = m - self.m0;
      // A rival who has gone can't go on with it.
      if (self.cause === "rival" && run.person(self.by).name !== self.name) return thaw(m, true);
      if (age) self.heat += 0.95 - clamp((recent(5) - 60) / (self.cause === "slump" ? 13 : 24), -0.9, 1.6) - friends() * 0.28 - clamp(boss.regard / 60, -0.6, 0.8);
      if (age >= 3 && self.heat <= 1.2) return thaw(m);
      if (age >= 5 && (self.heat >= 8 || age >= LONGEST)) {
        if (self.heat < 5.2) return thaw(m);
        self.stage = "talk";
        return "talk";
      }
      if (age === 0 || age % 3 !== 2 || d.chance(0.35)) sign(d, m, true);
      return null;
    }

    /** What the player does about a sign. Resolves nothing at once: the reply says how it's taken. */
    function respond(k, id, own = null) {
      const item = state.signs[k];
      const how = SIGN_REPLIES.find((x) => x.id === id);
      if (!item || item.reply || !how) return null;
      item.reply = id;
      if (own) item.words = own.text;
      const { self } = state;
      const from = run.person(item.from);
      const s = SIGNS.find((x) => x.id === item.id);
      const good = recent(5) >= 58;
      if (how.rude) crew.think(from, item.real ? -8 : -14);
      if (how.note) run.file({ kind: "self", who: from.id, text: `${run.ledger.nameOf(item.m)}. ${from.name} sent me this: "${s.subject}". It said: "${run.mailOf(k)}" I didn't answer. Nobody else was copied in.` });
      if (how.show) crew.think(boss, good ? 3 : -1);
      if (self && item.real) {
        self.seen.push(id);
        self.notes += how.note ? 1 : 0;
        const cool = how.cool[self.cause === "rival" ? 1 : 0];
        self.heat -= how.show && !good ? 0.1 : cool;
        item.said = {
          ask: self.cause === "slump" && item.from === boss.id ? `${from.first} looks at you for a moment. "Since you ask: I've stopped counting on it being done. I ought to have told you."` : `"Oh, it's nothing," says ${from.first}, a little too quickly. "Really. Don't read anything into it."`,
          note: "You've written it down, with the date.", show: good ? `${boss.first} reads it standing up, and then sits down. "Why haven't I been seeing more of this?"` : `${boss.first} thanks you, and puts it on a pile. It wasn't your best.`,
          accuse: `There's no answer. An hour later you see ${from.first} going into HR and closing the door.`,
        }[id];
      } else {
        item.said = { ask: `${from.first} looks puzzled, and then laughs. ${s.fair}`, note: `You've written it down, with the date. A week later you hear the reason by chance. ${s.fair}`, show: good ? `${boss.first} is pleased with it. As for the other thing: ${s.fair.charAt(0).toLowerCase()}${s.fair.slice(1)}` : `${boss.first} is kind about it. As for the other thing: ${s.fair.charAt(0).toLowerCase()}${s.fair.slice(1)}`, accuse: `${from.first} reads it twice. ${s.fair} They'll remember your answer for longer than you will.` }[id];
        if (how.rude) run.journal.incident({ kind: "accused", who: from, grave: 1, text: `You accused ${from.name} in writing of trying to push you out. There was nothing in it.` });
      }
      return item.said;
    }

    const list = () => state.signs.filter((s) => s.real).map((s) => ({ m: s.m, subject: SIGNS.find((x) => x.id === s.id).subject, meant: SIGNS.find((x) => x.id === s.id).real, reply: s.reply }));

    function thaw(m, left = false) {
      const { self } = state;
      const n = run.quarter();
      const why = left ? `${self.name}, who had been telling me that you weren't up to it, has gone. I've been through what I was told, and little of it holds up.`
        : self.cause === "rival" ? `For some months ${self.name} has been telling me that you weren't up to it. Politely, and often. I half believed it. Then I looked at what you'd actually done.`
          : "I'd nearly given up on you, and I'm sorry that you had to find it out from the minutes of a meeting. I should've said it to your face in the first week.";
      run.post({ from: boss.id, subject: "Something I owe you", kind: "note", text: `${why}\n\nSo, plainly: you were on your way out, and you aren't any more. ${self.notes > 1 ? "I hear that you kept a record. Keep it. I'd have wanted one." : "Next time, if it goes quiet around you, write down the dates. I would."}${list().length ? `\n\nIn case you'd wondered about these:\n${list().map((s) => `\u201c${s.subject}\u201d: ${s.meant}`).join("\n")}` : ""}\n\n${boss.first}` });
      run.career.moment(n, "good", self.cause === "rival" ? `${self.name} was easing you out, and you turned it round.` : "You were being eased out, and you worked your way back.");
      run.career.state.trust = Math.max(run.career.state.trust, 48);
      run.learnTerms(["Managing out", "Paper trail"]);
      state.ends.push({ how: "thaw", m, cause: self.cause, name: self.name, signs: list() });
      state.self = null;
      return "thaw";
    }

    /** The conversation, once it has been decided. What the player may do about it. */
    function talk() {
      const { self } = state;
      if (self?.stage !== "talk") return null;
      const vp = head("hr");
      return {
        present: [boss.id, vp.id], signs: list(), notes: self.notes,
        lines: [
          { who: vp.id, text: "Thank you for coming in. Do sit down. There's water." },
          { who: boss.id, text: run.ceo.style === "operator" ? "I'll be brief. It isn't working." : "This is harder than I thought it'd be. I don't think that this is the right place for you any more." },
          { who: vp.id, text: "We'd call it a mutual parting. Eight weeks' pay, and a reference. You'd sign that you won't speak ill of us, and we won't of you. We'd need to know today, ideally." },
          { who: boss.id, text: "(Looks at the paper, and not at you.) I'm sorry." },
        ],
        choices: [["sign", "Sign it: eight weeks' pay, and out by Friday"], ["bargain", "Say that you'll think overnight, and ask for four months' pay, the wording of the reference and no Friday"], ["contest", self.notes ? `Put ${self.notes === 1 ? "the date you wrote down" : `the ${self.notes} dates you wrote down`} on the table, and ask for the reasons in writing` : "Refuse, and ask for the reasons in writing"]],
      };
    }
    function decide(id) {
      const { self } = state;
      const n = run.quarter();
      const d = run.roll(`parting-${self.m0}`);
      run.learnTerms(["Severance", "Constructive dismissal", "Paper trail"]);
      const odds = clamp(0.06 + self.notes * 0.1 + friends() * 0.09 + (recent() > 66 ? 0.22 : recent() > 55 ? 0.08 : 0) + (self.cause === "rival" ? 0.08 : 0) - self.seen.filter((x) => x === "accuse").length * 0.1, 0.03, 0.8);
      if (id === "contest" && d.chance(odds)) {
        run.career.state.trust = 46;
        crew.think(boss, 6);
        if (self.cause === "rival") crew.think(run.person(self.by), -10);
        run.career.moment(n, "good", "They offered you the door, and you put the dates on the table and stayed.");
        run.buzz.stir({ key: "parting", text: "They tried to let the apprentice go, and the apprentice came with a list of dates. The apprentice is still here.", heat: 3, you: true });
        state.ends.push({ how: "stayed", m: run.month(), cause: self.cause, name: self.name, signs: list() });
        state.self = null;
        return { over: false, lines: [{ who: head("hr").id, text: "(Reads. Turns the page. Reads the first one again.) May we have a moment?" }, { who: boss.id, text: self.cause === "rival" ? "I've been told a story, and I've been told it by one person. That's my fault. Go back to your desk. We'll start again, you and I." : "Every one of these is true. I ought to have told you to your face, months ago. Go back to your desk. You've got two quarters, and this time you'll hear from me every week." }] };
      }
      const terms = id === "bargain" ? { weeks: 14, text: "They came back at fourteen weeks, with a reference that you'd written half of. Asking for a night to think hardly ever makes an offer worse." } : id === "sign" ? { weeks: 8, text: "You signed. It was the first offer, and first offers have room in them." } : { weeks: 8, text: self.notes ? "The dates helped, and they weren't enough. They paid what they'd offered, with much better manners." : "You'd nothing in writing, and they had a folder. They paid what they'd offered." };
      state.ends.push({ how: "out", m: run.month(), cause: self.cause, name: self.name, signs: list(), ...terms });
      state.self = null;
      const reason = self.cause === "rival" ? `${self.name} had been working on it for months.` : "The work hadn't been good enough for a while, and nobody had told you plainly.";
      run.career.moment(n, "bad", `Eased out by mutual consent, with ${terms.weeks} weeks' pay. ${reason}`);
      return { over: true, terms, reason, lines: [{ who: boss.id, text: id === "bargain" ? "That's fair. I'd have asked for more, in your place." : "Thank you. I hope that we'll be on good terms, one day." }] };
    }

    return {
      state, plan, waiting, view, topics, hear, answer, endings, month, respond, talk, decide, danger,
      reply: (k) => state.signs[k] ?? null, partsOf,
      /** For the talk at the end, if the game was closed in the middle of it. */
      due: () => state.self?.stage === "talk",
    };
  }

  globalThis.createSidelined = createSidelined;
}
