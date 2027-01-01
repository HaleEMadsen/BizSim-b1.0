// Where negotiations meet the rest of the game: when one comes up, who turns up to it, what the
// CEO makes of the result, and what follows. The haggling itself is in negotiation.js.
//
// A negotiation is a piece of work like any other, state.work["parley-..."], with `talks` on it:
//   { who: { id, name, title }, firm, brief, env, prep: { target, fallback, guess }, sit, result }
// `env` is what the other side knows. It is for the end, and never shown before then.
{
  const LOOKS = [
    "what you were after, and why|wanted|goal|target|aim|because|limit",
    "what they really needed|needed|wanted|cared|interest|worried|mattered",
    "what you gave and what you got for it|gave|in return|exchange|instead|traded|for it",
    "what you'd do differently|next time|would|should|differently|mistake|earlier|better",
  ];
  // Who sits on the other side, when it's nobody from here: [name, sex, age, race].
  const FACES = [
    ["Eleanor Drummond", "woman", "old", "white"], ["Stanley Wojcik", "man", "old", "white"], ["Bettina Krause", "woman", "middle-aged", "white"], ["Marcus Okafor", "man", "middle-aged", "black"],
    ["Farah Siddiqui", "woman", "young", "brown"], ["Leland Pruitt", "man", "old", "white"], ["Corinne Baptiste", "woman", "middle-aged", "black"], ["Rohan Mehta", "man", "young", "brown"],
    ["Dagny Halvorsen", "woman", "middle-aged", "white"], ["Vincent Scarpa", "man", "middle-aged", "white"], ["Harriet Loomis", "woman", "old", "white"], ["Felix Arbogast", "man", "young", "white"],
    ["Yolanda Prewitt", "woman", "middle-aged", "black"], ["Hector Salcedo", "man", "middle-aged", "brown"], ["Tabitha Crane", "woman", "young", "white"], ["Emmett Radford", "man", "old", "black"],
  ];
  const clip = (value, most) => (typeof value === "string" ? value.trim().slice(0, most) : "");

  /** `game` is what this needs of a run: see createRun(). */
  function createParley(game) {
    const { state, seen, roll, live, ledger, crew, career, ceo, boss, give, person, post, headOf, firstId, pacing, money = false } = game;
    state.after ??= []; // letters that will come next month

    // One person for each case that isn't settled within the house. Their ids and faces never change,
    // whichever of them turn up, because portraits are drawn in this order.
    const folk = (() => {
      const d = roll("across-the-table");
      const taken = new Set(crew.people.flatMap((p) => [p.first, p.last]));
      const faces = d.shuffle(FACES).sort((a, b) => a[0].split(" ").some((x) => taken.has(x)) - b[0].split(" ").some((x) => taken.has(x)));
      return NEGOTIATIONS.filter((k) => !k.insider).map((k, n) => {
        const [name, sex, age, race] = faces[n];
        return Object.assign(createStranger({ dice: roll(`across-${k.id}`), id: firstId + n, name, title: k.role.charAt(0).toUpperCase() + k.role.slice(1), sex, age }), { race, sits: k.id });
      });
    })();
    const find = (id) => folk.find((p) => p.id === id) ?? null;

    // ---- when

    // Somebody threatening to leave is a drama, so pacing.js says when. The others are ordinary work.
    pacing.offer("negotiation", { share: 2.5, most: NEGOTIATIONS.filter((k) => k.leaves).length, from: 2 });

    /** Whether this quarter has one: about every second does. Returns the month it falls in, or null. */
    function plan(n, load) {
      if (n < 2) return null;
      const d = roll(`parley-${n}`);
      const drama = pacing.inQuarter(n).find((e) => e.kind === "negotiation");
      const gap = n - (state.parleyed ?? 0);
      if (!drama && !d.chance(gap <= 1 ? 0.1 : gap === 2 ? 0.55 : 1)) return null;
      const kase = d.weighted(NEGOTIATIONS, (k) => (n < k.q[0] || n > k.q[1] || Boolean(k.leaves) !== Boolean(drama) || state.used.includes(`parley:${k.id}`) ? 0 : seen.includes(`parley:${k.id}`) ? 0.06 : 1));
      if (!kase) {
        if (drama) pacing.drop("negotiation", drama.m);
        return null;
      }
      const first = (n - 1) * 3 + 1;
      const place = drama ? drama.m - first : d.weighted([0, 1, 2], (k) => (pacing.busy(first + k) ? 0.05 : 1) / (1 + load[k]));
      state.parleyed = n;
      state.used.push(`parley:${kase.id}`);
      give({ kind: "parley", id: kase.id }, first + place);
      return place;
    }
    /** In finance it isn't drawn here: the CFO decides what there is to agree, and when. See finance.js. */
    function set(id, month, area) {
      state.used.push(`parley:${id}`);
      give({ kind: "parley", id }, month, { area });
    }
    /** After a promotion there is your own pay to talk about. */
    function promoted(n) {
      if (n * 3 + 1 <= ledger.months) give({ kind: "parley", id: `own-pay-${money ? "cfo-" : ""}${career.state.level}` }, n * 3 + 1);
    }

    // ---- who

    const personOf = (talks) => person(talks.who.id);

    /** Decide who is across the table, and what they know. Done on the day it lands. */
    function seat(work) {
      if (work.talks) return;
      const kase = caseOf(work.id);
      const d = roll(`seat-${work.key}`);
      let who;
      let firm = null;
      if (kase.own) who = { id: boss.id };
      else if (kase.insider) {
        const best = crew.people.filter((p) => kase.insider.includes(p.job.title)).sort((a, b) => b.traits.competence - a.traits.competence);
        who = { id: d.pick(best.slice(0, Math.max(1, Math.ceil(best.length / 3)))).id };
      } else {
        firm = d.pick(FIRMS[kase.firm]);
        who = { id: folk.find((p) => p.sits === kase.id).id };
      }
      const env = sealEnvelope(kase, d, { limit: kase.own ? career.pay() : null, facts: ledger.facts(work.given) });
      work.talks = { who, firm: kase.firm === "contractor" ? null : firm, env, prep: { target: "", fallback: "", guess: "" }, sit: null, result: null };
      const them = personOf(work.talks);
      Object.assign(who, { name: them.name, title: them.job.title });
      work.talks.brief = kase.brief(namesFor(kase, env, them, work.talks.firm));
    }

    /** The assignment as the rest of the game sees it. */
    function task(work) {
      seat(work);
      const kase = caseOf(work.id);
      return { ...kase, area: work.area, key: work.key, brief: work.talks.brief, table: null, papers: null, x: {}, looks: LOOKS, ceo: kase.lesson, write: "Tell me how it went, and why.", views: null, clues: null, asks: kase.clues.map(([title]) => asked(title)) };
    }

    /** The CFO sent you, in finance, and won't be asked what they know: the books' keeper will. */
    const asked = (title) => (money && title === "Chief Financial Officer" ? "Controller" : title);
    /** What somebody here could tell you before you sit down, or null. */
    function clue(work, p, holder) {
      if (work.talks?.sit) return null;
      const kase = caseOf(work.id);
      // Nobody is asked about themselves.
      const found = kase.clues.find(([title]) => holder(asked(title)) === p);
      if (!found || personOf(work.talks) === p) return null;
      const { env } = work.talks;
      return found[1] === "key" ? kase.trades.find((t) => t.id === env.wants).clue : `What I've picked up about their other choices: ${env.fallback.replace("They'd have", "They would have")}`;
    }

    // ---- at the table

    function tableFor(kase, talks, practice = false) {
      const them = personOf(talks);
      talks.sit ??= openTalks({ kase, env: talks.env, them, firm: talks.firm, prep: { ...talks.prep }, practice });
      return createTable({ chief: ceo.job, kase, state: talks.sit, them, ask: game.ask, d: live, situation: game.situation(), names: namesFor(kase, talks.env, them, talks.firm) });
    }
    /** Sit down, or go back to a talk that was broken off by closing the game. */
    const sit = (key) => tableFor(caseOf(state.work[key].id), state.work[key].talks);

    /** The same people and the same quarrel, with new figures and a new secret. It doesn't count. */
    function practise(key) {
      const work = state.work[key];
      const kase = caseOf(work.id);
      const env = sealEnvelope(kase, live, { limit: kase.own ? work.talks.env.limit : null, facts: ledger.facts(work.given) });
      const talks = { ...work.talks, env, sit: null, result: null, prep: { target: "", fallback: "", guess: "" } };
      talks.brief = kase.brief(namesFor(kase, env, personOf(talks), talks.firm));
      work.practice = { kind: "parley", id: work.id, title: `${work.title}, for practice`, practice: true, notes: [], talks, reading: null, done: state.month };
      return tableFor(kase, talks, true);
    }
    function practised(key) {
      const { talks } = state.work[key].practice;
      talks.result ??= reckonTalks(talks.sit);
      return talks.result;
    }

    // ---- afterwards

    /** Tell the CEO how it went. Marks the lot, and sets off whatever follows. */
    async function account(key, text) {
      const work = state.work[key];
      if (work.status !== "open" || work.marking) return work.result;
      const whole = task(work);
      const r = (work.talks.result = reckonTalks(work.talks.sit, { asked: work.notes.length }));
      work.marking = true;
      const marked = await judge({
        task: whole, x: {}, answer: { text }, ask: game.ask(), ceo, name: boss.name,
        situation: `${game.situation()}\nThey've just come back from the talks. ${outcomeLine(work, r)} You weren't in the room. Mark how well they understand what happened: whether the account is honest, fits these facts, explains their choices and learns something. A clear explanation of a bad result deserves a high mark. Excuses don't.`,
      });
      delete work.marking;
      return conclude(work, r, marked, text);
    }

    const outcomeLine = (work, r) => {
      const { env, sit, who } = work.talks;
      const kase = caseOf(work.id);
      if (r.deal) return `They agreed ${tableParts.describe(kase, env, r.deal)} with ${who.name}. ${kase.own ? `The letter had said ${figureOf(env.limit)}.` : `The limit you had set was ${figureOf(env.limit)}. ${r.broke ? "Counting what was thrown in, that is BEYOND the limit." : "It's within the limit."}`}`;
      return `There's no deal with ${who.name}. ${{ stormed: "They walked out, feeling insulted.", refused: "They turned down the final offer and left.", left: `The apprentice got up and left. The last thing on the table was ${tableParts.describe(kase, env, sit.ask)}.`, absent: "The apprentice never turned up." }[r.kind]}`;
    };

    /** The same, said to the player. */
    function yourLine(work, r) {
      const { env, sit, who } = work.talks;
      const kase = caseOf(work.id);
      if (r.deal) return `You agreed ${tableParts.describe(kase, env, r.deal)} with ${who.name}. ${kase.own ? `The letter had said ${figureOf(env.limit)}.` : r.broke ? `Counting what you threw in, that's past the ${ceo.job}'s limit of ${figureOf(env.limit)}.` : `The ${ceo.job}'s limit was ${figureOf(env.limit)}, and you kept to it.`}`;
      return `There's no deal with ${who.name}. ${{ stormed: "They walked out, insulted.", refused: "They turned down your final offer and left.", left: `You got up and left. The last thing on the table was ${tableParts.describe(kase, env, sit.ask)}.`, absent: "You never turned up." }[r.kind]}`;
    }

    function conclude(work, r, marked, text) {
      const kase = caseOf(work.id);
      const n = ledger.quarterOf(state.month);
      const { score, eased } = markTalks(r, marked.written.score);
      const worth = career.record({ key: work.key, title: work.title, area: work.area, score, critical: work.critical, n, size: work.size });
      work.status = "done";
      work.done = state.month;
      work.answer = { text: String(text ?? "").slice(0, 2500) };
      work.result = { ...marked, parts: [], score: Math.round(worth), raw: score, legwork: 0, eased, reaction: ceo.react(worth, roll(`react-${work.key}`)), terms: game.learnTerms(kase.teach), line: yourLine(work, r) };
      follow(work, r, marked.written.score, eased);
      return work.result;
    }

    /** The month is over and it was never finished. Returns true if it has been dealt with. */
    function lapse(work) {
      seat(work);
      const kase = caseOf(work.id);
      const { talks } = work;
      if (!talks.sit) {
        if (kase.own) {
          // You signed the letter. Most people do.
          Object.assign(work, { status: "skipped", excused: true });
          return true;
        }
        talks.result = { kind: "absent", deal: null, possible: true, goodwill: 30 };
        follow(work, talks.result, 0, 0);
        return false;
      }
      talks.sit.over ??= { kind: "left", deal: null };
      const r = (talks.result = reckonTalks(talks.sit, { asked: work.notes.length }));
      conclude(work, r, { written: { score: 15, found: LOOKS.map((l) => ({ label: l.split("|")[0], ok: false })), remark: "You never told me how it went. I had to ask them.", strong: "", better: "Come and tell me yourself, even if it went badly. Then most of all.", by: "rule" }, failed: null }, "");
      return true;
    }

    /** What comes of it: for them, for you, and for what people say. The company's results stay as they were. */
    function follow(work, r, told, eased) {
      const kase = caseOf(work.id);
      const { talks } = work;
      const them = personOf(talks);
      const n = ledger.quarterOf(state.month);
      const fair = r.kind !== "deal" && !r.possible && r.kind !== "stormed" && r.kind !== "absent";
      // Somebody who can explain what happened is forgiven most of it.
      const blame = 1 - Math.min(0.75, (told / 100) * 0.5 + eased * 0.6);
      const after = (from, subject, text) => state.after.push({ m: state.month + 1, from: from.id, subject, text });
      if (kase.own) {
        if (r.deal) career.state.pay = Math.max(career.pay(), Math.round((r.deal.price * career.pay()) / talks.env.limit));
        else if (r.kind === "stormed") career.state.trust = Math.max(0, career.state.trust - 5 * blame);
        else if (r.kind === "refused") career.state.trust = Math.max(0, career.state.trust - 1.5 * blame);
        crew.think(boss, Math.max(-5, Math.min(3, (r.goodwill - 50) / 9)));
        if (r.deal && r.deal.price > talks.env.limit) career.moment(n, "good", `You asked for more, and got it: ${figureOf(r.deal.price)} a year.`);
        return;
      }
      if (r.broke) {
        career.state.trust = Math.max(0, career.state.trust - 4 * blame);
        crew.learn(boss, "They agreed to more than they'd been allowed to.");
        after(headOf("cfo"), work.title, `I've just seen what was agreed with ${talks.who.name}. We'll honor it, since a handshake is a handshake. But the limit was ${figureOf(talks.env.limit)}, and limits here are set for a reason, usually by somebody who's been up all night with a spreadsheet. Next time, come back and ask first.`);
      }
      const head = headOf({ people: "hr", management: "hr", market: "sales", communication: "sales", operations: "coo", law: "hr" }[kase.area] ?? "cfo");
      if (kase.insider) {
        crew.think(them, r.deal ? (r.goodwill - 42) / 5 : (r.goodwill - 65) / 5);
        if (r.deal) crew.learn(them, "They sat down with you and you came to terms.");
      }
      if (kase.leaves && r.deal) {
        if (!r.broke) after(them, "Thank you", `I've told the other lot no. I don't think I've ever enjoyed writing an email so much. Thanks for hearing me out${r.goodwill > 60 ? ". You could've made that a lot more unpleasant, and you didn't" : ""}.`);
      } else if (kase.leaves) {
        (state.leaving ??= []).push({ id: them.id, name: them.name, m: state.month + 1 });
        const text = fair ? `The apprentice was sent to keep ${them.name}. It couldn't be done for the money, and the CEO says so too.` : `The apprentice was sent to keep ${them.name}, and ${them.name} is leaving.`;
        game.buzz.stir({ key: `parley-${work.key}`, text, heat: fair || blame < 0.5 ? 1 : 2, you: true, about: [them.id] });
        if (!fair) crew.think(head, -5 * blame);
      } else if (!r.deal) {
        const what = { customer: "has taken their business elsewhere", prospect: "has gone with somebody else", partner: "has signed with a rival of ours" }[kase.firm];
        if (what) after(head, talks.firm, `${talks.firm} ${what}. ${fair ? "For what they wanted to pay, they're welcome to them. You were right to get up." : blame < 0.5 ? "It's a pity. I heard how it went, and I might have ended up in the same place." : "I'd have liked to keep them."} We've filled the hole with other business, so you won't see it in the quarter. The sellers who had to fill it will remember, though.`);
        else if (kase.id === "budget-share") after(boss, work.title, `I've had to order it after all. It's done, and nobody's enjoyed it. ${fair ? "I don't think that you could've got it by asking." : "I'd hoped to be spared that."}`);
        else after(head, work.title, `Nothing came of it with ${talks.firm ?? talks.who.name}, so we've gone with the other plan. ${fair ? "Good. They wanted too much." : "It'll do. It cost us some time."}`);
        if (!fair) crew.think(head, -4 * blame);
      } else if (!r.broke && r.capture > 0.6) {
        after(head, work.title, `I've seen the terms you got from ${talks.firm ?? talks.who.name}. I'd have settled for worse, and I've been doing this for some time.`);
        crew.think(head, 4);
      }
      if (r.deal && r.capture > 0.8) career.moment(n, "good", `"${work.title}": you got nearly everything there was to get.`);
      if (r.kind === "stormed") career.moment(n, "bad", `"${work.title}": ${talks.who.name} walked out on you.`);
    }

    /** A new month: the letters that were waiting, and whoever has made good on it. Returns the departures. */
    function newMonth(m, depart) {
      for (const { from, subject, text } of state.after.filter((x) => x.m <= m)) post({ from, subject, text, kind: "note" });
      state.after = state.after.filter((x) => x.m > m);
      // Whoever you were going to sit down with may have been shown the door in the meantime.
      for (const key of state.order) {
        const work = state.work[key];
        if (work.kind === "parley" && work.status === "open" && work.talks && !work.talks.sit && person(work.talks.who.id)?.name !== work.talks.who.name) Object.assign(work, { status: "skipped", excused: true });
      }
      const due = (state.leaving ?? []).filter((x) => x.m <= m);
      if (due.length) state.leaving = state.leaving.filter((x) => x.m > m);
      // Unless they've left already, for some other reason.
      return due.filter((x) => person(x.id).name === x.name).map((x) => depart(x.id, "negotiation"));
    }

    return { folk, find, plan, set, promoted, seat, task, clue, sit, practise, practised, account, lapse, newMonth, personOf, yourLine };
  }

  globalThis.createParley = createParley;
}
