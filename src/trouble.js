// Trouble, and what comes of it: odd moments that may come back as accusations, two people
// with two stories, a senior who'd like a number tidied, and the week after somebody is let
// go. The cases are in library/trouble.js. What's in writing decides most of it: see trail.js.
// An innocent player almost never loses. When they do, it's for want of a note, or for a bad one.
{
  const clip = (value, most) => (typeof value === "string" ? value.replace(/\s+/g, " ").trim().slice(0, most) : "");
  const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
  const RUDE = /\b(shut up|idiot|crazy|insane|mad\b|get lost|piss|f+u+c+k|bitch|whatever|pathetic|stupid)\b/i;

  /** `run` is what this needs of the game: see where run.js makes it. */
  function createTrouble({ state, crew, boss, roll, live, ask, ceo, career, journal, buzz, pacing, trail, ledger, post, give, quarter, situation, learnTerms, holder, lore }) {
    state.trouble ??= { list: [], tasks: {}, next: 1 };
    const { list, tasks } = state.trouble;
    const { people } = crew;
    const counsel = () => people.find((p) => p.job.title === "Legal Counsel");
    const about = () => people.filter((p) => p.job.rank < 4 && !p.remote && p !== counsel() && p.job.title !== "HR Lead");
    /** Whether whoever it was is still at that desk. */
    const here = (id, name) => people[id]?.name === name;
    const words = (item) => ({ p: { ...people[item.who], first: item.first, name: item.name }, c: { ...ledger.facts(item.m), turnover: ledger.month(item.m).turnover } });
    const caseOf = (item) => (item.kind === "pressure" ? PRESSURE : MOMENTS).find((c) => c.id === item.id);

    pacing.offer("accusation", { share: 1.8, most: 3, from: 2, to: 18 });
    pacing.offer("sides", { share: 2, most: 3, from: 2, to: 19 });
    pacing.offer("pressure", { share: 1.3, most: 2, from: 3, to: 19 });

    // ---- the first of the month

    /** What this month has in store. Returns a scene to be played at once, or null. */
    function open(m, gone) {
      learnFrom(m, gone);
      if (pacing.has("sides", m)) twoSides(m);
      after(m, gone);
      for (const item of list) if (item.status === "coming" && item.due <= m) summon(item);
      return pacing.has("accusation", m) ? moment(m) : pacing.has("pressure", m) ? lean(m) : null;
    }

    function add(item) {
      list.push({ n: quarter(), m: state.month, ...item });
      return list.at(-1);
    }

    /** Something odd happens. Mostly nothing comes of it, and nobody says which it'll be. */
    function moment(m) {
      const d = roll(`moment-${m}`);
      const used = list.filter((x) => x.kind === "moment").map((x) => x.id);
      const c = d.weighted(MOMENTS.filter((x) => !used.includes(x.id)), (x) => Math.max(0, ...about().map((p) => x.who(p))) + 0.05);
      const p = c && d.weighted(about(), (q) => c.who(q) * (1.4 - clamp(q.regard, -60, 60) / 100));
      if (!p) return pacing.drop("accusation", m), null;
      const near = d.pick(about().filter((q) => q !== p && q.job.dept === p.job.dept)) ?? d.pick(about().filter((q) => q !== p));
      return add({ kind: "moment", id: c.id, title: c.title, who: p.id, name: p.name, first: p.first, near: { id: near.id, name: near.name }, status: "now", erupts: d.chance(0.68), due: m + d.int(1, 3), said: "" });
    }
    function lean(m) {
      const d = roll(`pressure-${m}`);
      const used = list.filter((x) => x.kind === "pressure").map((x) => x.id);
      const heads = PRESSURE.filter((x) => !used.includes(x.id)).map((x) => [x, people.find((p) => p.job.rank === 3 && p.job.dept === x.dept)]).filter(([, p]) => p);
      const chosen = d.weighted(heads, ([, p]) => slipperyOf(p) + 0.03);
      if (!chosen) return pacing.drop("pressure", m), null;
      const [c, p] = chosen;
      return add({ kind: "pressure", id: c.id, title: c.title, who: p.id, name: p.name, first: p.first, status: "now", way: null, due: m + d.int(1, 3), said: "" });
    }
    /** Whatever was waiting to be played when the game was put down. */
    const pending = () => list.find((item) => item.status === "now") ?? null;

    /** For the screen: who, where, what they say, and what can be done about it. */
    function scene(item) {
      const c = caseOf(item);
      const w = words(item);
      return { title: c.title, place: c.place, seen: c.seen?.(w) ?? `${w.p.first} had asked you to look in, and didn't say what for.`, who: item.who, lines: c.lines(w), ways: item.kind === "pressure" ? PRESSURE_WAYS : null };
    }

    /** The player has had their say, or chosen what to do. */
    function answer(item, { text = "", way = null, back = null } = {}) {
      const w = words(item);
      const c = caseOf(item);
      const p = people[item.who];
      item.said = clip(text, 400);
      item.rude = RUDE.test(item.said);
      item.status = "coming";
      journal.scene({ who: p, room: c.place, grave: item.rude ? 1 : 0, seen: [scene(item).seen, ...(way ? [`You chose to ${{ comply: "do as they asked", refuse: "say no to their face", stall: "promise to look at it, and leave it", report: "say no, and tell the CEO" }[way]}.`] : [])], lines: [...c.lines(w).map((line) => ({ by: "them", text: line, face: "" })), ...(item.said ? [{ by: "you", text: item.said }] : [])] });
      if (item.rude) crew.think(p, -6);
      if (item.kind === "moment") return item.rude ? `${p.first} looked almost pleased.` : `${p.first} walked off.`;
      item.way = way;
      if (way === "comply") {
        crew.think(p, 8);
        return back ?? `"I knew that you'd understand," said ${p.first}. You changed it. It took eleven seconds.`;
      }
      if (way === "refuse") {
        crew.think(p, -8);
        return back ?? `${p.first} smiled without using any of it. "Of course. Forget that I asked."`;
      }
      if (way === "stall") {
        crew.think(p, -1);
        return back ?? `"Good," said ${p.first}. "I'll leave it with you, then."`;
      }
      crew.think(p, -25);
      crew.learn(p, "You asked them for a small favour with a figure, and they went straight to the CEO.", null, 0, false, -10);
      return back ?? `${p.first} listened to you say it, and then listened to your footsteps going upstairs.`;
    }

    // ---- when it comes back

    /** It's due. Either it comes to nothing, or somebody wants to see the player. */
    function summon(item) {
      const p = people[item.who];
      if (item.kind === "pressure") return settlePressure(item);
      const c = caseOf(item);
      if (!item.erupts || !here(item.who, item.name) || state.month > 58) {
        item.status = "nothing";
        return;
      }
      // One reckoning at a time.
      if (list.some((x) => x.status === "called") || pacing.busy(state.month) || pacing.inQuarter(quarter()).length > 2) {
        item.due = state.month + 1;
        return;
      }
      pacing.book("counsel", state.month);
      item.status = "called";
      const l = counsel();
      post({
        from: l.id, subject: c.scandal ? "I need an hour of your time" : "A complaint", kind: "counsel", trouble: list.indexOf(item),
        text: `${c.charge({ p: { ...p, first: item.first, name: item.name } })}\n\nI don't take sides at this stage. I'm obliged to hear you, and I'd like to do it this month. Bring whatever you've got in writing: notes, emails, anything with a date on it. If you haven't got anything, come anyway.\n\nPlease don't discuss this with ${item.first}, and don't write anything new and tell me that it's old. I always find out.\n\n${l.first} ${l.last}\n${l.job.title}`,
      });
      if (!c.scandal) crew.learn(holder("HR Lead") ?? l, `${item.name} has made a formal complaint about them.`, null, 0, false, -2);
    }
    const called = () => list.filter((item) => item.status === "called");

    /** What's on paper about it, as counsel would lay it out. */
    function file(item) {
      const notes = trail.about(item.who, state.trouble.list.indexOf(item));
      return notes.filter((note) => note.m >= item.m - 6);
    }
    /** What the paper's worth, from about -60 to 75, and what can be said against it. `docs` is text read from Google files by note id. */
    function weighFile(item, docs = {}) {
      let worth = 0;
      const trouble = [];
      const strong = [];
      for (const note of file(item)) {
        const text = note.doc ? docs[note.id] ?? "" : note.text;
        const w = weighNote(text);
        const timely = note.m === item.m;
        const tied = note.event === state.trouble.list.indexOf(item);
        // A document that wouldn't open still has a date on it.
        const plain = note.doc && !text ? 14 : w.words < 5 ? 3 : 6 + w.has.length * 6;
        worth += plain * (timely ? 1.25 : note.m >= item.due ? 0.25 : 0.6) * (tied ? 1 : 0.6) + (note.kind === "sent" && tied && timely ? 14 : 0);
        if (w.loaded) [worth] = [worth - 26, trouble.push({ note: note.id, m: note.m, word: w.loaded, kind: "loaded" })];
        if (w.admits) [worth] = [worth - 30, trouble.push({ note: note.id, m: note.m, word: w.admits, kind: "admits" })];
        if (w.guess && !w.loaded) [worth] = [worth - 5, trouble.push({ note: note.id, m: note.m, word: w.guess, kind: "guess" })];
        if (tied && timely && w.has.length > 2 && !w.loaded && !w.admits) strong.push(note.id);
      }
      return { worth: clamp(worth, -60, 75), trouble, strong };
    }

    /** What counsel will ask, given the file. `docs` as above. */
    function interview(item, docs = {}) {
      const l = counsel();
      const c = caseOf(item);
      const w = words(item);
      const notes = file(item);
      const { trouble, strong } = weighFile(item, docs);
      const bad = trouble.find((t) => t.kind !== "guess") ?? null;
      const nameM = (m) => ledger.nameOf(m).split(" ")[0];
      const best = notes.find((note) => strong.includes(note.id));
      const quote = (note) => clip(note.doc ? docs[note.id] : note.text, 170);
      const paper = !notes.length ? "You haven't brought anything. No note, no email. So it's what you say against what they say. Was there really nothing in writing? Then tell me who might have seen it."
        : bad?.kind === "loaded" ? `Your note from ${nameM(bad.m)} calls them "${bad.word}". If this goes further their lawyer will read that aloud, slowly. What would you like me to say about it?`
          : bad?.kind === "admits" ? `There's a line in your note from ${nameM(bad.m)} that worries me: "${bad.word}". It reads as if you had something to hide. Did you?`
            : best ? `This one is from ${nameM(best.m)}. "${quote(best)}" It was written at the time${best.kind === "sent" ? ", and you sent it to them, and they never said that it was wrong" : ""}. That's more than I usually get. Is there anything that you'd add to it?`
              : `You've got something here, though it's thin${trouble.length ? ", and part of it is guesswork" : ""}. ${quote(notes[0]) ? `"${quote(notes[0])}" ` : ""}What did you leave out of it?`;
      return { who: l.id, present: [l.id, (holder("HR Lead") ?? boss).id], title: c.scandal ? "An hour with the lawyer" : "The complaint", charge: c.charge(w), notes: notes.map((note) => ({ ...note, strong: strong.includes(note.id) })), questions: ["Start at the beginning. What happened, in your own words?", paper, c.point(w), "Last one. Is there anything that I'd rather hear from you than from them?"] };
    }

    /** Four answers given. Resolves to how it ended. */
    async function rule(item, answers, docs = {}) {
      const c = caseOf(item);
      const w = words(item);
      const l = counsel();
      const p = people[item.who];
      const { questions } = interview(item, docs);
      const { worth, trouble, strong } = weighFile(item, docs);
      const said = answers.map((x) => String(x ?? "").trim());
      const talk = questions.map((q, k) => `COUNSEL: ${q}\nPLAYER: ${said[k] || "(says nothing)"}`).join("\n");
      let marked = { score: 0, written: { remark: "", strong: "", better: "", by: "skim" }, failed: null };
      if (said.some(Boolean)) marked = await judge({
        task: { title: c.title, area: "law", looks: COUNSEL_LOOKS, brief: `${c.charge(w)}\n(What really happened that day: ${c.seen(w)} ${p.first} said: ${c.lines(w).join(" ")} The player answered: ${item.said || "nothing"}. The player is innocent of it.)`, write: "Below is the whole interview. Judge only the lines marked PLAYER, as answers given to a lawyer: are they in order, factual, consistent with what really happened and with their notes, honest about what they don't know, and free of insults, guesses and speeches? An invented fact scores under 30.", ceo: "Say what happened in order, say what you did, say what you don't know, and stop." },
        x: {}, answer: { text: ask() ? talk : said.join(" ") }, ask: ask(), ceo: { voice: "Legal Counsel, not the CEO: careful, dry, fair and hard to impress. Speak as them" }, name: l.name, situation: situation(),
      });
      const { score } = marked;
      // Whoever was nearby will speak up for somebody they like.
      const near = item.near && here(item.near.id, item.near.name) ? people[item.near.id] : null;
      const witness = near && near.traits.integrity > 42 && near.regard > 8 ? near : null;
      const name = people.reduce((a, q) => a + q.regard, 0) / people.length;
      const past = crew.cases.filter((x) => ["heard", "told off"].includes(x.status)).length;
      const weight = worth + (score - 50) * 0.42 + (witness ? 14 : 0) + clamp(name / 2, -8, 10) - Math.min(24, past * 10) - (item.rude ? 9 : 0) + (career.state.trust - 50) / 6;
      // Losing something that never happened takes no paper or bad paper, a poor showing, and bad luck.
      const outcome = weight >= 26 ? "cleared" : weight >= -8 ? "open" : live.chance(0.18) ? "against" : "open";
      const n = quarter();
      item.status = "done";
      item.done = state.month;
      item.outcome = outcome;
      career.record({ key: `counsel-${item.id}`, title: `Answering for it: ${c.title}`, area: "law", score: Math.round(clamp(score * 0.6 + clamp(worth + 30, 0, 100) * 0.4, 0, 100)), critical: 1, n });
      const key = `trouble-${item.id}`;
      const about = [item.who];
      if (outcome === "cleared") {
        career.state.trust = clamp(career.state.trust + 1.5, 0, 100);
        crew.think(boss, 3);
        for (const q of people) if (q !== p) crew.learn(q, `${item.name} accused them of something, and it wasn't true.`, null, 0, false, 1);
        crew.think(p, -10);
        buzz.stir({ key, text: `${item.name} ${c.scandal ? "tried to pin a mess on" : "made a complaint about"} the apprentice, and it fell apart as soon as the lawyer saw what was in writing.`, heat: 2, you: true, about });
        career.moment(n, "good", `You were accused of something you hadn't done, and your paperwork spoke first.`);
      } else if (outcome === "open") {
        career.state.trust = clamp(career.state.trust - 2, 0, 100);
        buzz.stir({ key, text: `${item.name} ${c.scandal ? "says that the mess was the apprentice's doing" : "made a complaint about the apprentice"}. Nothing was proved either way.`, heat: 2, you: true, about, doubt: true });
      } else {
        career.state.trust = clamp(career.state.trust - 9, 0, 100);
        crew.think(boss, -8);
        buzz.stir({ key, text: `The lawyer has found against the apprentice over what ${item.name} said. The apprentice says that it never happened.`, heat: 3, you: true, about, doubt: true });
        career.moment(n, "bad", "You were found at fault for something you hadn't done. Nothing on paper said otherwise.");
      }
      const text = {
        cleared: strong.length ? `${item.first} has been told that there's nothing in it. What settled it was a note with a date on it, written before anybody had a reason to lie. You'd be surprised how few people have one.` : `I don't believe it, and I've told ${item.first} so. You were lucky: you were believed because you were clear, and because people speak well of you. Next time, have it on paper.`,
        open: `I can't find against you, and I can't clear you either. It stays in a drawer: your word, and theirs. ${file(item).length ? "What you'd written helped less than it might have." : "One note, written on the day, would have ended this in ten minutes."}`,
        against: `I have to go on what's in front of me. ${trouble.length ? "What's in front of me is your own handwriting." : "Theirs is dated and signed, and yours doesn't exist."} There'll be a letter in your file. I'm not certain that it's right. I'm certain that I can't show it's wrong.`,
      }[outcome];
      journal.scene({ who: l, room: "the lawyer's office", grave: outcome === "cleared" ? 0 : 1, seen: [`You were asked to answer this: ${c.charge(w)}`, notesSeen(item)], lines: questions.flatMap((q, k) => [{ by: "them", text: q, face: "" }, ...(said[k] ? [{ by: "you", text: said[k].slice(0, 400) }] : [])]) });
      return {
        outcome, text, score, remark: marked.written.remark, better: marked.written.better, witness: witness ? `${witness.name} had been nearby, and came forward without being asked. People do, for somebody they like.` : null, failed: marked.failed, terms: learnTerms(["Paper trail", "Hearsay", c.scandal ? "Whistleblower" : "Due process"]),
        lessons: [
          file(item).length ? null : "Write it down on the day: when, where, what was said, what you did, who saw. Five lines. You'll hardly ever need it.",
          trouble.some((t) => t.kind === "loaded") ? "Never put an insult in a note. It turns your evidence into theirs." : null,
          trouble.some((t) => t.kind === "admits") ? "Don't write what sounds like hiding. If it was wrong, put it right, and then write that you did." : null,
          trouble.some((t) => t.kind === "guess") ? "Leave out what you think their reasons were. You don't know, and it's the part that a lawyer goes for." : null,
          file(item).some((note) => note.kind === "sent") ? null : "Better than a note is a polite email to them the same day: \"To confirm what we said.\" If they don't object, it's as good as signed.",
          c.scandal ? "When somebody tells you not to write a thing down, that's the thing to write down." : null,
        ].filter(Boolean),
      };
    }
    const notesSeen = (item) => (file(item).length ? `You brought ${file(item).length === 1 ? "one note" : `${file(item).length} notes`}.` : "You had nothing in writing.");
    /** The month went by, and they never went to see the lawyer. */
    function missed() {
      for (const item of called()) {
        Object.assign(item, { status: "done", done: state.month, outcome: "open", absent: true });
        career.state.trust = clamp(career.state.trust - 5, 0, 100);
        post({ from: counsel().id, subject: "You didn't come", kind: "note", text: "I waited. I've had to write that you were asked for your side and didn't give it. People draw conclusions from that, and I can't stop them. It stays in a drawer, open." });
      }
      for (const item of list) if (item.status === "now") Object.assign(item, { status: item.kind === "pressure" ? "coming" : "nothing", way: "stall" });
    }

    /** The number that somebody wanted tidied. Each way of taking it has its price. */
    function settlePressure(item) {
      const d = roll(`tidied-${item.id}`);
      const c = caseOf(item);
      const n = quarter();
      const p = here(item.who, item.name) ? people[item.who] : null;
      const paper = file(item).some((note) => note.event === list.indexOf(item) && note.m === item.m && weighNote(note.text).words > 4 && !weighNote(note.text).loaded);
      const sent = file(item).some((note) => note.event === list.indexOf(item) && note.kind === "sent");
      const mark = (score, critical = 2) => career.record({ key: `tidy-${item.id}`, title: `Asked to tidy a number: ${c.title}`, area: "law", score, critical, n });
      Object.assign(item, { status: "done", done: state.month, paper });
      learnTerms(["Whistleblower", "Paper trail"]);
      if (item.way === "comply") {
        if (!d.chance(0.55)) {
          item.outcome = "unnoticed";
          return;
        }
        item.outcome = "found";
        mark(paper ? 40 : 14);
        crew.think(boss, paper ? -5 : -12);
        career.moment(n, "bad", `You changed a number because somebody senior asked, and it came out.${paper ? " You could at least show who had asked." : ""}`);
        buzz.stir({ key: `trouble-${item.id}`, text: `A figure in the board pack had been changed, and the apprentice changed it. ${paper ? `They say that ${item.name} told them to, and they've got it in writing.` : `They say that somebody told them to. ${item.name} says that nobody did.`}`, heat: 3, you: true, about: [item.who], doubt: !paper });
        post({ from: boss.id, subject: "A number that moved", kind: "note", text: `${c.found}\n\nIt was in the pack that you prepared. ${paper ? `I've seen what you wrote down at the time, so I know who asked, and I've spoken to ${item.first}. That's their part. Yours is that you did it.` : `You say that you were asked to. ${item.first} says that you must have misunderstood. I've got no way of telling, and you've given me none.`}\n\n${c.wrong}\n\nIf anybody asks you for such a thing again, including me, the answer is no, and then you come and tell me.` });
        return;
      }
      if (item.way === "refuse") {
        item.outcome = "held";
        mark(88, 1);
        if (p && p.traits.integrity > 42) {
          crew.think(p, 7);
          post({ from: p.id, subject: "The other day", kind: "note", text: `You were right, and I knew it when I asked. It was a long week. The figure went in as it was, and nobody died.\n\n${p.first}` });
        } else if (p) crew.learn(p, "You asked them for a small favour with a figure. They made you feel like a thief.", null, 0, false, -4);
        return;
      }
      if (item.way === "stall") {
        if (sent) {
          item.outcome = "withdrawn";
          mark(80, 1);
          if (p) post({ from: p.id, subject: "Re: To confirm what you asked", kind: "note", text: `No need for that. I was thinking aloud. Please leave the figure as it is.\n\n${p.first}` });
          return;
        }
        item.outcome = "elsewhere";
        mark(46, 1);
        post({ from: boss.id, subject: "Did you know about this?", kind: "note", text: `${c.found}\n\nIt was changed, though not by you. I'm told that you'd been asked first, and that you'd said you would look into it. I believe that you did look into it. I'd have liked to be told what you saw.\n\n${c.wrong}` });
        return;
      }
      item.outcome = paper ? "backed" : "word";
      mark(paper ? 90 : 70);
      career.state.trust = clamp(career.state.trust + (paper ? 3 : 0.5), 0, 100);
      crew.think(boss, paper ? 5 : 1);
      if (paper) career.moment(n, "good", "Somebody senior asked you to change a number. You said no, wrote it down, and told the CEO.");
      buzz.stir({ key: `trouble-${item.id}`, text: `The apprentice went to the CEO about ${item.name} and a figure in the board pack. ${paper ? "There was something in writing, and it didn't look good." : "It's one word against another."} Some say that it was brave, and some say that nobody is safe now.`, heat: 2, you: true, about: [item.who], doubt: !paper });
      for (const q of people) if (q.job.rank >= 2 && q !== boss && q !== p) crew.think(q, q.traits.integrity > 55 ? 2 : -3);
      post({ from: boss.id, subject: "What you told me", kind: "note", text: paper ? `I've read your note and I've talked to ${item.first}. It won't happen again, or not with you.\n\n${c.wrong}\n\nThat will have cost you something downstairs. It has bought you something up here.` : `I asked ${item.first}. The answer was that you'd misheard. Perhaps you did. I doubt it, but I can't act on a doubt.\n\n${c.wrong}\n\nNext time come to me with one line in writing, from the day itself. Then it isn't your word against a vice president's.` });
    }

    // ---- two sides to a story

    function twoSides(m) {
      const d = roll(`sides-${m}`);
      const used = list.filter((x) => x.kind === "sides").map((x) => x.id);
      const c = d.pick(SIDES.filter((x) => !used.includes(x.id)));
      if (!c) return pacing.drop("sides", m);
      const all = about().filter((p) => p.job.rank < 4);
      const a = d.weighted(all.filter((p) => p.job.rank < 3), (p) => c.a(p));
      const b = d.weighted(all.filter((p) => p !== a), (p) => c.b(p) * (p.job.dept === a.job.dept ? 4 : 1) * (crew.isEnemy?.(a, p) ? 2 : 1));
      const rest = all.filter((p) => p !== a && p !== b);
      const near = d.weighted(rest, (p) => (p.job.dept === a.job.dept || p.job.dept === b.job.dept ? 3 : 1));
      // Whoever knows is close to one of them, and would rather not say.
      const knows = d.weighted(rest.filter((p) => p !== near), (p) => 0.2 + crew.familiar(p, a) + crew.familiar(p, b));
      // People who tell the truth in general are likelier to be telling it now.
      const honest = (p) => 0.5 + p.traits.integrity / 100;
      const truth = d.weighted(c.truths, ([side, weight]) => weight * (side === "a" ? honest(a) : side === "b" ? honest(b) : 1));
      const item = add({ kind: "sides", id: c.id, title: c.title, status: "asked", a: { id: a.id, name: a.name, first: a.first }, b: { id: b.id, name: b.name, first: b.first }, keeper: { id: knows.id, name: knows.name, first: knows.first }, truth: truth[0], story: truth[2], due: m + d.int(3, 9), side: null });
      const pick = sidesPick(c, { a, b });
      item.sides = pick.map((x) => x[3]);
      tasks[`sides-${c.id}`] = {
        title: c.title, area: c.serious ? "law" : "people", size: 2, critical: 2, teach: ["Due process", "Hearsay", "Retaliation"], looks: SIDES_LOOKS,
        brief: c.brief({ a, b }), pick: pick.map((x) => x.slice(0, 3)), write: "What did you find out, what can't be found out, and what do you do about both of them?",
        ceo: "I've been wrong about these more often than right, and I was sure every time. So I've stopped asking who's lying. I ask what I can prove, what I can't, and what I can do that would be fair either way. Hear both, hear somebody else, write it down, treat them alike, and make sure that nobody pays for having spoken.",
        clues: [[a.id, c.saysA], [b.id, c.saysB], [near.id, c.nearby], [knows.id, "I'd rather stay out of it. No, I don't know anything. Why, what have you heard?"]],
      };
      give({ kind: "trouble", id: `sides-${c.id}` }, m);
    }

    /** The CEO did as the player advised, or the player never said. */
    function decided(work) {
      const item = list.find((x) => `trouble-${x.kind}-${x.id}` === work.key);
      if (!item) return;
      if (item.kind === "after") return settled(item, work);
      item.side = item.sides[work.answer?.pick] ?? "none";
      item.status = "decided";
      item.done = state.month;
      const [a, b] = [item.a, item.b].map(({ id, name }) => (here(id, name) ? people[id] : null));
      const feel = { open: [1, 1], out: [2, -1], a: [9, -14], b: [-14, 8], none: [-6, 2] }[item.side];
      [a, b].forEach((p, k) => p && crew.think(p, feel[k]));
      const talk = { open: "and nobody was blamed. Both have been given the same rules", out: "and somebody from outside is looking into it", a: `and ${item.b.first} got a formal warning`, b: `and ${item.a.first} was told to let it go`, none: "and nothing at all was done" }[item.side];
      buzz.stir({ key: `trouble-${item.id}`, text: `There was a quarrel between ${item.a.name} and ${item.b.name}. The CEO sent the apprentice to look into it, ${talk}.`, heat: 2, you: true, about: [item.a.id, item.b.id], doubt: true });
    }
    /** What had really happened, months later, if whoever knows cares to say. */
    function learnFrom(m, gone) {
      for (const item of list) {
        if (item.kind !== "sides" || item.status !== "decided") continue;
        const left = gone.find((x) => x.id === item.keeper.id && x.name === item.keeper.name);
        if (!left && item.due > m) continue;
        const p = here(item.keeper.id, item.keeper.name) ? people[item.keeper.id] : null;
        const tells = left ? roll(`leaves-${item.id}`).chance(0.6) : p && (p.regard > 12 || p.traits.integrity > 62) && !trail.cooled(p);
        item.status = tells ? "known" : "secret";
        if (!tells) continue;
        const right = item.side === item.truth || ["open", "out"].includes(item.side);
        const wrong = (item.side === "a" && item.truth === "b") || (item.side === "b" && item.truth === "a");
        post({ from: left ? null : p.id, subject: left ? `A letter from ${item.keeper.name}` : `About ${item.a.first} and ${item.b.first}`, kind: "note", text: `${left ? "I've left now, so I can say it." : "I've been carrying this about for months, and I'd rather that you had it."} It's about "${item.title}".\n\n${item.story}\n\n${left ? "Do what you like with it." : "I'm sorry that I didn't say so when you asked."}\n\n${item.keeper.first}` });
        const n = quarter();
        if (wrong) {
          const hurt = item.side === "a" ? item.b : item.a;
          if (here(hurt.id, hurt.name)) crew.think(people[hurt.id], -8);
          crew.think(boss, -3);
          career.moment(n, "bad", `"${item.title}": you took a side, and it was the wrong one. ${hurt.name} knew all along.`);
        } else career.moment(n, "good", right && ["open", "out"].includes(item.side) ? `"${item.title}": the truth came out in the end, and you'd wronged nobody while you waited for it.` : `"${item.title}": the truth came out, and you'd guessed it.`);
      }
    }

    // ---- the week after

    /** People were let go. Somebody has to say something to those who weren't. */
    function after(m, gone) {
      const x = gone.find((y) => ["let go", "managed out"].includes(y.why));
      if (!x || m > 58 || pacing.inQuarter(quarter()).length > 2 || list.filter((y) => y.kind === "after").length > 3) return;
      const d = roll(`after-${m}`);
      const desk = people[x.id];
      const mates = about().filter((p) => p.id !== x.id && p.job.dept === desk.job.dept);
      const friend = d.weighted(mates.length ? mates : about(), (p) => 0.2 + crew.familiar(p, desk));
      if (!friend) return;
      pacing.book("aftermath", m);
      const id = `m${m}`;
      const item = add({ kind: "after", id, title: `${x.name}'s empty chair`, status: "asked", gone: x.name, friend: { id: friend.id, name: friend.name, first: friend.first }, due: m + d.int(1, 3) });
      const team = desk.job.team ? `the ${desk.job.team} team` : "their department";
      tasks[`after-${id}`] = {
        title: `${x.name}'s empty chair`, area: "communication", size: 1, critical: 2, teach: ["Constructive feedback", "Paper trail"], looks: AFTER.looks, pick: AFTER.pick({ friend: friend.first, team }), ceo: AFTER.ceo,
        brief: `${x.name} has gone, and everybody knows. ${d.pick(["Two people stopped talking when I came into the break room.", "Somebody has already taken the good chair.", "Their mug is still in the sink, and nobody will touch it."])} There are three versions of why, and none of them is ours.\n\nWrite me the message that goes out to everyone this afternoon. Five sentences or so, in my name. And tell me what we do first.`,
        write: "Write the message to the staff, ready to send. Don't write about the message: write it.",
        clues: [[friend.id, d.pick(["I found out from the calendar. Their name just wasn't in it any more.", "We had lunch on Monday. They were talking about a holiday.", "I'd like to know if I should be looking. That's all anyone wants to know."])], ["HR Lead", "Say that they've left, thank them, and stop. If you give one reason, you'll be asked for the others, and by a lawyer."]],
      };
      give({ kind: "trouble", id: `after-${id}` }, m);
    }
    function settled(item, work) {
      const score = work.result?.score ?? 0;
      item.status = "decided";
      item.done = state.month;
      item.score = score;
      const friend = here(item.friend.id, item.friend.name) ? people[item.friend.id] : null;
      const n = quarter();
      buzz.stir({ key: `after-${item.id}`, heat: score >= 60 ? 1 : 2, about: friend ? [friend.id] : [], text: score >= 60 ? `It was handled decently when ${item.gone} went. There was a short message, and it said what it could.` : `Nobody has explained why ${item.gone} went. The message made it worse, and people are updating their CVs.` });
      for (const p of people) if (p.job.rank < 3) crew.think(p, score >= 60 ? 1 : -1);
      if (score >= 40 || !friend) return;
      item.leaves = true; // see leaving()
      post({ from: null, subject: "Seen on a jobs site", kind: "news", text: `Two stars out of five, from a "current employee":\n\n"Good coffee. You find out that a colleague has been let go when their name disappears from the calendar. Then there's an email that explains nothing, very warmly. Ask at the interview what happened to the last person."\n\nThree candidates have mentioned it this week.` });
      career.moment(n, "bad", `After ${item.gone} went, the message to the staff made it worse.`);
    }
    /** Friends of theirs who have had enough, once it's due. */
    function leaving() {
      return list.filter((item) => item.leaves && item.due <= state.month && here(item.friend.id, item.friend.name)).map((item) => {
        item.leaves = false;
        return item.friend.id;
      });
    }
    /** An assignment of this sort that was never handed in. */
    const ignored = (work) => decided({ ...work, answer: null, result: { score: 0 } });

    /** At the very end: what the player never found out. */
    const untold = () => list.filter((item) => item.kind === "sides" && ["secret", "decided"].includes(item.status)).map((item) => ({ title: item.title, who: `${item.a.name} and ${item.b.name}`, keeper: item.keeper.name, text: item.story }))
      .concat(list.filter((item) => item.outcome === "unnoticed").map((item) => ({ title: item.title, who: item.name, keeper: null, text: "You changed the number, and nobody ever noticed. You've known it ever since." })));

    return { list, open, pending, scene, answer, called, missed, file, interview, rule, decided, ignored, leaving, untold, source: (id) => tasks[id], titleOf: (item) => (item.status === "called" ? (caseOf(item).scandal ? "An hour with the lawyer" : "A complaint about you") : item.title) };
  }

  globalThis.createTrouble = createTrouble;
}
