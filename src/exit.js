// The way out. After five years the head of People asks three questions, as they ask everyone,
// and the CEO writes a reference. The questions are the last chance to say something useful.
// The reference says what the record allows, in the language that references are written in,
// and beside it stands what it means. The rules decide its tone; Claude only finds the words.
{
  const THINK = { model: "claude-sonnet-5-6", modelTier: "default", effort: "low", cache: false };
  const clip = (value, most) => (typeof value === "string" ? value.replace(/\s+/g, " ").trim().slice(0, most) : "");
  // What a reader who has read a hundred of them hears.
  const TONES = [
    { from: 84, id: "warm", close: "I'd hire them again tomorrow, and I'd pay them more. If you don't take them, please tell me, as I'll have made a mistake in letting them go.", means: "That's as strong as it gets. \u201cI'd hire them again\u201d is the only sentence that anybody looks for, and it's there, with a joke after it. People don't joke in references that they're worried about." },
    { from: 66, id: "good", close: "I'd be glad to work with them again, and I recommend them.", means: "It's a good one. It names real work and it recommends you outright. What keeps it from being the best is that it never says \u201ctomorrow\u201d." },
    { from: 48, id: "polite", close: "They'll do well in a place that gives them clear tasks and some time. I wish them every success.", means: "Read it again. It's friendly, and it never says \u201cI recommend\u201d. Whoever reads references for a living looks for what's missing. \u201cClear tasks and some time\u201d means that you weren't ready to be left alone." },
    { from: 0, id: "cool", close: "I can confirm the dates above. I wish them well.", means: "The dates and good wishes. It's what one writes when there's nothing to say that would help. Don't use it. Ask for a reference from somebody here who liked your work: there's nearly always one." },
  ];

  /** `run` is what a playthrough lends it: see run.js. `state` is plain data in the saved game. */
  function createExit(state, run) {
    const { crew, boss, career } = run;
    const { people } = crew;

    /** Only for those who see it through. Nobody asks a person with a cardboard box how it was. */
    const due = () => run.phase() === "over" && !state.done;

    const asker = () => run.headOf("hr");
    const others = () => people.filter((p) => p !== boss && !p.remote);
    /** The three questions. `who` offers names to choose from. */
    const questions = () => [
      { id: "change", text: "We ask everybody the same three things. The first one's easy. If you'd run this place for a day, what would you have changed?" },
      { id: "thanks", text: "Who here made a difference to you? They hardly ever find out, so I make a point of telling them.", who: others().filter((p) => p.regard > -5).sort((a, b) => b.regard - a.regard || a.job.rank - b.job.rank).slice(0, 14).map((p) => [p.id, `${p.name}, ${p.job.title}`]), none: "Nobody in particular" },
      { id: "tell", text: "And the last one. (The door is closed first.) Is there anything about how somebody here goes about things that we ought to know? You're leaving. It's the one day when it costs you nothing.", who: ["cfo", "coo", "sales", "hr"].map(run.headOf).filter((p) => p !== boss && p !== asker()).map((p) => [p.id, `${p.name}, ${p.job.title}`]), none: "No, nothing" },
    ];

    /** What comes back: said in the room, or, for the last one, found out afterwards. */
    function answer(id, given) {
      const h = asker();
      state.answers ??= {};
      if (id === "change") {
        const text = clip(given, 700);
        state.answers.change = text;
        if (text.length < 4) return "\u201cNothing? Then either we're perfect or you're polite.\u201d It's written down as \u201cpolite\u201d.";
        const loud = /\b(idiot|useless|hate|stupid|worst|joke|pathetic|hell)\b/i.test(text);
        state.answers.loud = loud;
        return loud ? `${h.first} writes for a while, and it's shorter than what you said. \u201cI'll put that it was heartfelt.\u201d` : text.length > 60 ? `${h.first} writes it down word for word, which takes a while. \u201cThat's the first one this year that I'll read out upstairs.\u201d` : `${h.first} writes it down. \u201cI hear that one a lot,\u201d and it isn't clear whether that's a yes.`;
      }
      const p = given === null ? null : people[given];
      state.answers[id] = p ? { id: p.id, name: p.name, first: p.first, title: p.job.title } : null;
      if (id === "thanks") {
        if (!p) return "\u201cThat's all right. People mostly think of somebody on the way home.\u201d";
        crew.think(p, 12);
        return `\u201c${p.name}. I'd not have guessed.\u201d A note is made. \u201cI'll go by this afternoon, before you've gone.\u201d`;
      }
      if (!p) return "\u201cGood.\u201d The pen goes down rather quickly.";
      state.answers.came = run.ambitions.confess(p.id) ?? "They looked into it, and there was nothing to look into. Still, it's better asked.";
      return `${h.first} doesn't look surprised, and doesn't look anything else either. \u201cThank you. You won't hear what comes of it.\u201d`;
    }

    /** What the CEO has to go on, and the tone that it allows. */
    function basis() {
      const { trust, level } = career.state;
      const form = career.form(200) ?? 0;
      const score = trust * 0.5 + form * 0.4 + level * 7 - (state.answers?.loud ? 4 : 0);
      const done = career.state.results.filter((r) => !r.skipped && !/^(ease|reading|meeting|asked|visit|incident)-/.test(r.key));
      const best = done.slice().sort((a, b) => b.score * (0.8 + b.critical * 0.1) - a.score * (0.8 + a.critical * 0.1))[0] ?? null;
      // A finance reference speaks of finance.
      const skills = career.skills().filter((s) => s.count > 1 && (!run.light || ["books", "costs", "cash", "capital", "conduct"].includes(s.area))).sort((a, b) => b.average - a.average);
      const missed = career.state.results.filter((r) => r.skipped && !r.excused).length;
      const liked = people.filter((p) => p.regard > 20).length - people.filter((p) => p.regard < -20).length;
      const worked = run.aftermath.all().filter((x) => x.how === "well").at(-1) ?? null;
      return { score, tone: TONES.find((t) => score >= t.from) ?? TONES.at(-1), best, strong: skills[0] ?? null, weak: skills.at(-1) ?? null, missed, liked, worked };
    }

    function plain(b) {
      const { tone, best, strong, worked, missed, liked } = b;
      const since = run.reign(); // the boss may have come later than the player did
      const lines = [`To whoever reads this,`, `The bearer of this letter worked in ${since ? "this" : "my"} office for ${run.pace.span}, ${since ? `the last of them for me, since ${run.ledger.nameOf(since.m)}, ` : ""}and leaves as ${career.title()}.`];
      const body = [];
      if (tone.id !== "cool") {
        if (best && best.score >= 60) body.push(`The piece of work I remember is \u201c${best.title}\u201d. I've had worse from people with three times the pay.`);
        if (worked) body.push(`I followed their advice on \u201c${worked.title}\u201d, and it worked.`);
        if (strong && strong.average >= 60) body.push(`They're strongest in ${strong.name.toLowerCase()}.`);
        body.push(liked > 6 ? "People here were glad to see them come in, which I can't say of everybody who works for me." : liked < -2 ? "They have a direct manner, and it doesn't suit everyone." : "They got on with people well enough.");
        body.push(missed > 6 ? "They worked at their own pace." : missed ? "They nearly always did what they'd said." : `In ${run.pace.span} they never once left me waiting for something.`);
      }
      lines.push(body.join(" "), tone.close, `${boss.name}\n${boss.job.title}`);
      return lines.filter(Boolean).join("\n\n");
    }

    /** The reference. Resolves to { text, means, tone, by }, and is written only once. */
    async function reference() {
      if (state.reference) return state.reference;
      const b = basis();
      const out = { text: plain(b), means: b.tone.means, tone: b.tone.id, by: "record" };
      const claude = run.ask();
      if (claude && b.tone.id !== "cool") {
        try {
          const { text } = await claude([{ role: "user", content: `You are ${boss.name}, ${boss.job.title} of a small business software company. You are ${run.ceo.voice}.${run.reign() ? ` You've been their boss only since ${run.ledger.nameOf(run.reign().m)}, after ${run.reign().was}.` : ""} Your apprentice of ${run.pace.span} is leaving, as ${career.title()}. Write their reference: a real one, as an experienced boss writes it, 90 to 140 words, to an unknown reader. Never give their name: say "they".

WHAT YOU MAY SAY, and nothing beyond it
Best work: ${b.best ? `"${b.best.title}" (${Math.round(b.best.score)}/100)` : "nothing stands out"}.${b.worked ? ` You followed their advice on "${b.worked.title}" and it worked: ${b.worked.told}` : ""}
Strongest in ${b.strong?.name ?? "no one subject"}, weakest in ${b.weak?.name ?? "no one subject"}.
Left undone: ${b.missed} pieces of work. ${b.liked > 6 ? "Well liked." : b.liked < -2 ? "Not much liked." : "Got on well enough."}
THE TONE: ${b.tone.id}. End with exactly this: "${b.tone.close}"
References say hard things by leaving them out. Don't state a weakness outright; leave a gap where the praise would be. No clichés, no adjectives in threes, no figures or marks.
Reply with the letter alone, starting "To whoever reads this,". No signature.` }], THINK);
          const said = String(text ?? "").trim().slice(0, 1500);
          if (said.length > 200 && /^To whoever/i.test(said)) Object.assign(out, { text: `${said}\n\n${boss.name}\n${boss.job.title}`, by: "claude" });
        } catch {
          // The plain letter will do.
        }
      }
      return (state.reference = out);
    }
    const finish = () => (state.done = true);

    /** For the verdict page, or null if there never was one. */
    const report = () => (state.reference ? { ...state.reference, answers: state.answers ?? {}, asker: state.asker ?? null } : null);
    const begin = () => (state.asker = { id: asker().id, name: asker().name });
    return { state, due, begin, asker, questions, answer, reference, finish, report };
  }

  globalThis.createExit = createExit;
}
