// What the heads of department are after, and what they do about it, whether or not anybody is
// watching. Each has one thing on their mind at a time. How they go about it follows from who
// they are: integrity decides whether they ask, arrange or cheat; the careful leave fewer
// traces; the able move faster; the talkative let more people know. The player is never told.
// They may ask around, form a view, and do something about it, or be used without noticing.
{
  const clamp = (x, low, high) => Math.max(low, Math.min(high, x));
  const HEADS_OF = ["cfo", "coo", "sales", "hr"];
  const JOB = { controller: "Controller", billing: "Billing & Payroll Specialist", hr: "HR Lead", legal: "Legal Counsel", desk: "Receptionist", it: "IT Support" };
  const ENOUGH = 2; // people who saw something, before an accusation is more than a feeling

  /** `run` is what a playthrough lends it: see run.js. `state` is plain data in the saved game. */
  function createAmbitions(state, run) {
    Object.assign(state, { list: [], used: [], favours: 0, ...state });
    const { crew, boss, lore, career } = run;
    const { people } = crew;
    const from = (item) => AMBITIONS.find((x) => x.id === item.id);
    const keepName = (p) => ({ id: p.id, name: p.name, first: p.first, sex: p.sex, title: p.job.title });
    const still = (who) => people[who.id]?.name === who.name;
    const words = (item) => ({ ...item.cast, o: boss.first, boss });
    const movesOf = (item) => {
      const ways = from(item);
      return item.way === "crooked" && ways.crooked ? [...ways.grey.slice(0, 2), ...ways.crooked] : ways[item.way] ?? ways.grey;
    };

    /** How far they'd go. Nobody is certain to be honest, but the honest are very nearly so. */
    const wayOf = (p, d) => {
      const x = p.traits.integrity + d.between(-9, 9);
      return x >= 58 ? "straight" : x >= 36 || run.light ? "grey" : "crooked";
    };

    // ---- what they do

    /** The rival who watches them, and somebody good who works for them. */
    function castFor(a, d) {
      const rivals = HEADS_OF.map(run.headOf).filter((p) => p !== a && p !== boss);
      const near = people.filter((p) => p.job.dept === a.job.dept && p !== a && p.job.rank < 3 && !p.remote && !Object.values(JOB).includes(p.job.title));
      const c = d.weighted(near, (p) => p.traits.competence);
      return c ? { b: keepName(d.weighted(rivals, (p) => (crew.isEnemy(a, p) ? 4 : 1))), c: keepName(c) } : null;
    }

    function begin(dept, m) {
      const a = run.headOf(dept);
      if (a === boss) return null;
      const d = run.roll(`want-${dept}-${m}`);
      const free = AMBITIONS.filter((x) => !state.used.includes(x.id));
      const want = d.weighted(free, (x) => x.weight(a, crew, boss));
      if (!want) return null;
      const others = castFor(a, d);
      if (!others) return null;
      state.used.push(want.id);
      const item = {
        n: state.list.length, id: want.id, dept, way: wayOf(a, d), m0: m, due: m + d.int(0, 2), step: 0, over: null, asked: false, guess: null, notes: [], seen: [], favour: null, done: null,
        cast: { a: keepName(a), ...others },
      };
      state.list.push(item);
      return item;
    }
    /** What this head is up to now, or what they were up to last. */
    const current = (dept) => state.list.filter((x) => x.dept === dept && !x.over && still(x.cast.a)).at(-1) ?? null;

    /** Who saw it. The careless are seen by more people than they think. */
    function witnesses(item, who, d) {
      const { a, b, c } = item.cast;
      const one = who === "mate" ? people[c.id] : who === "rival" ? people[b.id] : people.find((p) => p.job.title === JOB[who]);
      const list = one && one.id !== a.id && one !== boss ? [one] : [];
      if (d.chance(clamp((70 - people[a.id].traits.conscientiousness) / 90, 0.05, 0.6))) {
        const other = d.pick(people.filter((p) => p.job.dept === people[a.id].job.dept && p.id !== a.id && !p.remote && p.job.rank < 3 && !list.includes(p)));
        if (other) list.push(other);
      }
      return list;
    }

    /** The next thing they do. Some of it is seen, and nobody says what it means. */
    function move(item, m) {
      const d = run.roll(`move-${item.n}-${item.step}`);
      const step = movesOf(item)[item.step];
      if (!still(item.cast.b) || !still(item.cast.c)) Object.assign(item.cast, castFor(people[item.cast.a.id], d));
      const r = words(item);
      const grave = item.way === "crooked" && item.step > 1;
      for (const [who, text, garbled] of step.tell ?? []) {
        const knowers = witnesses(item, who, d);
        if (knowers.length) lore.add({ m, text: `${knowers[0].name} (${knowers[0].job.title}) has seen something, and puts it like this: \u201c${text(r)}\u201d`, garbled: garbled?.(r) ?? null, knowers, secret: grave ? 2 : 1, about: [knowers[0].id, item.cast.a.id], keep: grave });
        item.seen.push({ m, step: item.step, k: step.tell.findIndex(([w]) => w === who), who: knowers.map((p) => p.id), text: text(r) });
      }
      if (step.mail) {
        const [subject, text] = step.mail(r);
        run.post({ from: item.cast.a.id, subject, text, kind: "news", want: item.n });
        item.seen.push({ m, step: item.step, k: "mail", who: [] });
      }
      const a = people[item.cast.a.id];
      if (step.ask && !run.light && item.way !== "straight" && a.regard > -20 && state.favours < 4 && d.chance(0.75)) {
        const f = FAVOURS[step.ask];
        item.favour = { id: step.ask, m, reply: null };
        state.favours++;
        run.post({ from: a.id, subject: f.subject, kind: "favour", want: item.n, text: `${f.text(r)}\n\n${a.first}` });
      }
      item.step++;
      const { competence, conscientiousness } = a.traits;
      item.due = m + Math.round(clamp(4.6 - (competence + conscientiousness - 100) / 45 + d.between(-1, 1), 2, 7)) + (run.light ? 2 : 0);
      if (item.step >= movesOf(item).length) item.last = m;
    }

    /** Once a month. Returns the ids of heads who have to go. */
    function month(m) {
      const gone = [];
      if (m < 3) return gone;
      for (const [k, dept] of HEADS_OF.entries()) {
        const a = run.headOf(dept);
        if (a === boss) continue;
        // Whoever has left takes their plans along.
        for (const x of state.list) if (x.dept === dept && !x.over && !still(x.cast.a)) finish(x, "left", m);
        const item = current(dept);
        if (!item) {
          const last = state.list.filter((x) => x.dept === dept).at(-1);
          const wait = last ? last.over.m + 5 : 3 + k * 2 + run.roll(`first-${dept}`).int(0, 2);
          if (m >= wait && m < 54) begin(dept, m);
          continue;
        }
        if (item.probe && item.probe.due <= m) {
          if (settle(item, m)) gone.push(item.cast.a.id);
          continue;
        }
        if (item.probe) continue;
        if (item.step < movesOf(item).length) {
          if (item.due <= m) move(item, m);
        } else if (m - item.last >= 4) {
          const d = run.roll(`ends-${item.n}-${m}`);
          // Cheats are mostly caught by accident, and the untidy ones sooner.
          if (item.way !== "crooked") finish(item, "faded", m);
          else if (m < 59 && d.chance(clamp(0.05 + (60 - people[item.cast.a.id].traits.conscientiousness) / 400, 0.02, 0.16))) {
            caught(item, m, "It came out by accident, as it mostly does: somebody was on holiday, and somebody else opened the post.");
            gone.push(item.cast.a.id);
          }
        }
      }
      return gone;
    }
    const finish = (item, how, m = run.month()) => (item.over = { how, m });

    /** It's out, and they're going. */
    function caught(item, m, how, yours = false) {
      const r = words(item);
      finish(item, yours ? "exposed" : "caught", m);
      run.learnTerms([...from(item).terms, "Internal controls"]);
      run.post({ from: boss.id, subject: `About ${r.a.name}`, kind: "note", text: `${r.a.name} is leaving us today. You'll hear several versions, so here's the true one. ${from(item).truth.crooked(r)}\n\n${how}\n\nIt never touched the published figures, and it did touch people. ${yours ? "You said something when it would have been easier not to. I shan't forget it." : "Somebody must have noticed something, months ago. I'd like to work somewhere they'd have told me."}\n\n${boss.first}` });
      run.buzz.stir({ key: `caught-${item.n}`, text: `${r.a.name} has been dismissed. ${from(item).truth.crooked(r)}`, heat: 3, about: [r.a.id] });
      if (item.favour?.reply === "along") {
        run.career.moment(run.quarter(), "bad", `You did ${r.a.name} a small favour. ${FAVOURS[item.favour.id].done(r)} It looked different once ${r.a.first} had been dismissed.`);
        crew.think(boss, -4);
      }
    }

    // ---- what the player may find out

    /** A small favour, answered. Returns what comes back. */
    function favour(n, reply, own = null) {
      const item = state.list[n];
      if (!item?.favour || item.favour.reply || !FAVOUR_REPLIES.some(([id]) => id === reply)) return null;
      item.favour.reply = reply;
      if (own) item.favour.words = own.text;
      const { a } = item.cast;
      if (!still(a)) return (item.favour.said = `${a.first} has gone, so it hardly matters now.`);
      const p = people[a.id];
      if (reply === "along") crew.think(p, 9);
      else if (reply === "no") crew.think(p, p.traits.agreeableness > 55 ? -1 : -5);
      else crew.think(p, item.id === "duty" ? 1 : -1.5);
      item.favour.said = own?.back ?? { along: "\u201cYou're a treasure. I knew that you'd understand how things work.\u201d", ask: "\u201cOh, nothing really. Forget that I mentioned it.\u201d You notice that it isn't mentioned again, by anybody, rather carefully.", no: p.traits.agreeableness > 55 ? "\u201cOf course. It was wrong of me to ask.\u201d" : "\u201cNoted.\u201d It's a short word, and it was sent four seconds after yours." }[reply];
      // Asking what it's for is the best evidence there is: they had to decide what to say.
      if (reply === "ask") note(item, { who: a.id, name: a.name, title: a.title, say: `Asked for a favour, and then wouldn't say what it was for: \u201c${FAVOURS[item.favour.id].text(words(item))}\u201d` });
      return item.favour.said;
    }
    function note(item, entry) {
      if (item.notes.some((x) => x.say === entry.say)) return false;
      item.notes.push({ m: run.month(), ...entry });
      return true;
    }

    /** The player begins to wonder about one of them. Until then nobody has a reason to bring it up. */
    function wonder(dept) {
      state.wonder ??= {};
      state.wonder[dept] = true;
    }
    const wondering = (dept) => Boolean(state.wonder?.[dept]);

    const told = (item, p) => item.seen.filter((x) => x.who.includes(p.id));
    /** What somebody would say if they were asked how a head runs things: see topics() in run.js. */
    const topics = (p) => HEADS_OF.filter((dept) => wondering(dept) && run.headOf(dept) !== p && run.headOf(dept) !== boss && p !== boss).flatMap((dept) => {
      const a = run.headOf(dept);
      const item = current(dept);
      const mine = item ? told(item, p).filter((x) => !item.notes.some((y) => y.who === p.id && y.step === x.step)) : [];
      const under = p.job.dept === a.job.dept;
      if (!mine.length && !under) return [];
      // It's about somebody's boss, so they have to trust whoever is asking, or like to talk.
      const cold = p.regard + (p.traits.gossip - 50) / 2 + (p.traits.integrity - 50) / 4 - (crew.isAlly(p, a) ? 18 : 0) + (crew.isEnemy(p, a) ? 15 : 0) < 2;
      const title = `How ${a.name} runs things`;
      if (cold) return [{ key: `odd:${dept}`, title, text: null, cold: true, heard: false }];
      return [{ key: `odd:${dept}`, title, text: mine.at(-1)?.text ?? `${a.first}? ${under ? "Fine to work for. I've got nothing to tell you." : "I only see them in meetings."}`, step: mine.at(-1)?.step ?? null, heard: Boolean(state.dull?.[`${dept}-${p.id}`] === run.month()) }];
    });
    /** They've told the player. Asking has its price: whoever can't keep a secret mentions that you asked. */
    function hear(topic, p, say) {
      const dept = topic.key.split(":")[1];
      const item = current(dept);
      (state.dull ??= {})[`${dept}-${p.id}`] = run.month();
      if (item && topic.step !== null && topic.step !== undefined) note(item, { who: p.id, name: p.name, title: p.job.title, step: topic.step, say });
      const a = run.headOf(dept);
      if (run.roll(`leak-${dept}-${p.id}-${run.month()}`).chance(clamp((p.traits.gossip - p.traits.integrity) / 160 + 0.12 + (crew.isAlly(p, a) ? 0.15 : 0), 0.02, 0.6))) {
        crew.learn(a, `They've been going round asking people how you run your department.`, p, 1, false, -4);
        crew.think(a, -5);
        if (item) item.wary = true;
      }
      return true;
    }

    /** What the player has to go on about a head: what they were told, and what was sent to everybody. */
    function evidence(dept) {
      const item = current(dept);
      if (!item) return { notes: [], mails: [], item: null };
      return { item, notes: item.notes, mails: item.seen.filter((x) => x.k === "mail").map((x) => ({ m: x.m, subject: movesOf(item)[x.step].mail(words(item))[0] })) };
    }
    /** A private view, changed as often as they like. Nobody else sees it. */
    function guess(dept, id) {
      wonder(dept);
      const item = current(dept);
      (state.views ??= {})[dept] = { id, name: run.headOf(dept).name, m: run.month() };
      if (item) item.guess = id;
    }
    const view = (dept) => (state.views?.[dept]?.name === run.headOf(dept).name ? state.views[dept].id : null);

    const WAYS = [
      ["word", (a) => `Ask ${a.first} about it, face to face`],
      ["boss", () => `Tell ${boss.first} what you think is going on`],
      ["law", () => "Take what you've got to the lawyer, and leave your opinion out of it"],
    ];
    const ways = (dept) => WAYS.map(([id, text]) => ({ id, text: text(run.headOf(dept)) }));
    /** Whether anything can be done now: not twice on the same evidence, and not without having looked. */
    const ready = (dept) => {
      const { item, notes, mails } = evidence(dept);
      return Boolean(view(dept) && (notes.length || mails.length) && !item.probe && (!item.raised || notes.length > item.raised.proof));
    };

    /**
     * The player does something about it. Whether they're right matters less than what they can
     * show, and to whom. Returns { title, text }.
     */
    function raise(dept, way) {
      if (!ready(dept)) return null;
      const { item, notes } = evidence(dept);
      const a = run.headOf(dept);
      const m = run.month();
      const right = view(dept) === item.id;
      const proof = notes.length;
      const { way: how } = item;
      const r = words(item);
      const n = run.quarter();
      item.raised = { way, m, right, proof };
      const mark = (score, title) => career.record({ key: `motive-${item.n}`, title, area: way === "law" ? "law" : "management", score, critical: 1, n, size: 1 });
      const said = (title, text) => ((item.raised.title = title), (item.raised.text = text), { title, text });
      run.learnTerms(from(item).terms);

      if (way === "law") {
        if (how === "crooked" && proof) {
          item.probe = { due: m + 2, by: "law" };
          return said("The lawyer closes the door", `The lawyer writes down who said what, and when, and nothing that you think about it. \u201cThank you. You've told me what you were told, and not what it means. Do you know how rare that is? You'll hear nothing for a while. Don't ask.\u201d`);
        }
        return said("The lawyer is kind about it", proof ? `The lawyer reads it twice. \u201cIt isn't pretty. It isn't against any rule, either. If the law punished ambition there'd be nobody left on the top floor. Keep your notes, and keep them dull.\u201d` : `\u201cSo you've read an email that all of us were sent, and you've got a feeling. I've got feelings too. Come back when somebody has seen something.\u201d`);
      }

      if (way === "word") {
        if (item.id === "duty") {
          crew.think(a, right ? 7 : -2);
          finish(item, "understood");
          return said(right ? `${a.first} sits down` : `${a.first} looks at you for a while`, right ? `\u201cYou're the first who hasn't asked me what I'm up to.\u201d ${a.first} tells you, without the name: somebody in the team is very ill. \u201cNow you know why I shut the door. Please go on not knowing.\u201d` : `\u201cIs that what they're saying?\u201d There's a long silence. \u201cSomebody in my team is very ill, and I promised to keep it quiet. I'd have liked to be asked before I was suspected.\u201d`);
        }
        if (how === "straight") {
          crew.think(a, right ? 5 : -3);
          finish(item, "understood");
          return said(`${a.first} laughs`, `\u201c${right ? `Of course I do. ${r.o} knows, too.` : "That? No. It's much simpler than that."}\u201d ${from(item).truth.straight(r)} You only had to ask.`);
        }
        crew.think(a, how === "crooked" ? -16 : right ? (a.traits.agreeableness > 50 ? -2 : -8) : -5);
        if (how === "crooked") {
          // Now they know that somebody knows. They tidy up, or they stop.
          if (a.traits.neuroticism > 62) finish(item, "stopped");
          else item.due = m + 9;
          return said(`${a.first} smiles, eventually`, `\u201cWho else have you mentioned this to?\u201d It's an odd first question. After that it's all very friendly. The next morning two folders have gone from a shelf, and there's a gap where they stood.`);
        }
        if (right && proof) finish(item, "stopped");
        return said(right ? `${a.first} looks at the door, and then at you` : `${a.first} raises an eyebrow`, right ? `\u201cEverybody up here wants something. I'd worry about anyone who says that they don't.\u201d ${a.first} isn't angry, quite. ${proof ? "But it stops, more or less. It's hard to go on arranging things once somebody's watching you arrange them." : "Nor does anything change. You had nothing to show, and it was noticed."}` : `\u201cIs that what you think? How interesting.\u201d You were wrong about what it was, and right that it was something, and now ${a.first} knows both.`);
      }

      // The CEO wants to know who says so.
      if (how === "crooked" && proof >= ENOUGH) {
        item.probe = { due: m + 2, by: "boss" };
        return said(`${boss.first} stops writing`, `You say what you were told, and by whom, and ${boss.first} doesn't interrupt. \u201cTwo people who don't know about each other. That's not gossip any more.\u201d A pause. \u201cGo back to work, and look as if we'd talked about the weather.\u201d`);
      }
      if (how === "crooked") {
        crew.think(boss, -1);
        if (item.wary) crew.think(a, -10);
        item.raised = null; // it may be raised again, with more
        item.tries = (item.tries ?? 0) + 1;
        return { title: `${boss.first} waits for the rest of it`, text: `\u201cAnd who saw this?\u201d ${proof ? "One person. " : "Nobody, exactly. "}\u201cThen I've got one of my directors on one side, and on the other I've got a corridor. I'm not saying that you're wrong. Bring me ${proof ? "somebody else" : "somebody who saw something"}.\u201d` };
      }
      if (how === "straight" || item.id === "duty") {
        career.state.trust = clamp(career.state.trust - 3, 0, 100);
        crew.think(a, -14);
        crew.learn(a, "They went to the CEO about you behind your back, and there was nothing in it.", boss, 0, false, -8);
        mark(28, `A suspicion about ${a.name}`);
        finish(item, "wronged");
        return said(`${boss.first} puts down the pen`, `\u201cI know all about that, because ${a.first} told me in the first week.\u201d ${from(item).truth[how](r)} \u201cYou might have asked ${a.first}. It'd have cost you a minute. This way it's cost you ${a.first}.\u201d`);
      }
      if (right && proof) {
        career.state.trust = clamp(career.state.trust + 2.5, 0, 100);
        crew.think(a, -7);
        mark(proof >= ENOUGH ? 90 : 76, `Seeing what ${a.name} was after`);
        finish(item, "curbed");
        return said(`${boss.first} nods slowly`, `\u201cYes. I'd wondered.\u201d ${from(item).truth.grey(r)} \u201cI don't mind people wanting things. It gets them out of bed. But I like to know what it is, so that I know what I'm being told. I'll have a word. I shan't say where it came from. ${a.first} will guess.\u201d`);
      }
      career.state.trust = clamp(career.state.trust - 1, 0, 100);
      crew.think(a, -6);
      return said(`${boss.first} looks out of the window`, right ? `\u201cYou may well be right. But you've brought me a feeling. I've got plenty of my own.\u201d` : `\u201cHm. That isn't what I'd have said that ${a.first} wants. Look again. Look at what gets protected when something has to be cut.\u201d`);
    }

    /** The quiet enquiry is over. True if somebody has to go. */
    function settle(item, m) {
      const { by } = item.probe;
      item.probe = null;
      const n = run.quarter();
      career.record({ key: `motive-${item.n}`, title: `What you noticed about ${item.cast.a.name}`, area: by === "law" ? "law" : "management", score: by === "law" ? 94 : 88, critical: 2, n, size: 1 });
      career.state.trust = clamp(career.state.trust + (by === "law" ? 4 : 5), 0, 100);
      career.moment(n, "good", `You noticed what ${item.cast.a.name} was doing, asked around quietly, and said so to somebody who could stop it.`);
      caught(item, m, by === "law" ? "The lawyer had dates and names, and so it took a morning and not a year." : "Two people had seen different halves of it, and somebody put the halves together.", true);
      return true;
    }

    /** Somebody from outside has seen something, and doesn't know what it means. */
    function hint(who, text) {
      const item = state.list.filter((x) => !x.over && !x.probe && x.way === "crooked" && x.step > 1 && still(x.cast.a)).at(-1);
      if (!item) return null;
      wonder(item.dept);
      note(item, { who: -1, name: who.name, title: who.job.title, say: text(item.cast.a) });
      return item.cast.a;
    }

    /** At the way out, the player names somebody: see exit.js. Returns what comes of it, or null. */
    function confess(id) {
      const item = state.list.find((x) => x.cast.a.id === id && still(x.cast.a) && !x.over);
      if (!item) return null;
      const r = words(item);
      if (item.way === "crooked" && item.step > 2) {
        finish(item, "exposed", 60);
        return `They looked into it the week you left. ${from(item).truth.crooked(r)} ${r.a.first} was gone within the month.`;
      }
      return item.way === "straight" || item.id === "duty" ? `They looked into it, and there was nothing to find. ${from(item).truth[item.way](r)}` : `They already half knew. ${from(item).truth[item.way](r)}`;
    }

    /** For the verdict: what they'd all been after, and what the player had made of it. */
    function reveal() {
      return state.list.filter((x) => x.step > 0).map((item) => {
        const r = words(item);
        const x = from(item);
        const how = item.over?.how;
        const guessed = item.guess ? (item.guess === item.id ? "You had it right." : `You thought: ${AMBITIONS.find((y) => y.id === item.guess)?.label.toLowerCase()}.`) : "You never put a name to it.";
        const end = { exposed: "It came out because of you.", caught: "It came out by accident.", curbed: `You told ${boss.first}, and it was dealt with.`, stopped: "It stopped after you'd had a word.", understood: "You asked, and were told.", wronged: `You went to ${boss.first} about it, and shouldn't have.`, left: "They left before it came to anything.", faded: "It ran its course." }[how] ?? (item.way === "crooked" ? "Nobody ever found out." : "It's still going on.");
        return { n: item.n, id: item.id, way: item.way, name: r.a.name, title: item.cast.a.title, label: x.label, truth: x.truth[item.way](r), lesson: x.lesson, guessed, right: item.guess === item.id, end, used: item.favour?.reply === "along" ? FAVOURS[item.favour.id].done(r) : null };
      });
    }

    return { state, month, current, wonder, wondering, topics, hear, evidence, guess, view, ways, ready, raise, favour, hint, confess, reveal, labels: () => AMBITIONS.map(({ id, label }) => [id, label]), raised: (dept) => current(dept)?.raised ?? null };
  }

  globalThis.createAmbitions = createAmbitions;
}
