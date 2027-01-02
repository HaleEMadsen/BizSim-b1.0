// The end of a run, whether after five years, at the door or by resigning: how it went, what people made of
// you, what to work on, and what was really happening. The marks and moments come straight
// from the record. Claude, where there is one, reads the lot and says what the pattern is.
{
  const mean = (list) => (list.length ? list.reduce((a, b) => a + b, 0) / list.length : 0);
  const clip = (value, most) => (typeof value === "string" ? value.replace(/\s+/g, " ").trim().slice(0, most) : "");

  // Where a finance career of five years ends, and from which score. The player came to learn what
  // the owner of a business should know, so that's what it says.
  const FINANCE_ENDS = [
    [88, "The next one in the chair", "When the present CFO gets up, nobody will look round the room for long. You could also walk out of here and run the money of a business of your own, and know what you were signing."],
    [74, "Ready to run the money", "You'd be given the books of a smaller company, and the keys to its bank account. You'd ring your old CFO about twice in the first year."],
    [60, "Safe with a spreadsheet", "They'd keep you, and gladly. You can say what happened and mostly what will. The next step is to say what should."],
    [46, "Promising, not yet proved", "You can follow the money when somebody shows you where it went in. If you had your own business tomorrow, you'd want a good accountant, and you'd know what to ask them. That's worth a lot more than it sounds."],
    [-Infinity, "Still learning the trade", "You sat with the numbers for five years, and that's more than most owners ever do. Go back to three of them: cash, margin, and what a customer's worth. The rest is decoration."],
  ];

  /** Where a career like this one would go next. Taken from trust, form and rank together. */
  function standing(career, fired, parting, extra = 0, left = null, finance = false) {
    const { trust, level } = career.state;
    const form = career.form(200) ?? 0;
    if (parting) return ["Parted by mutual consent", `It's what the letter says. ${parting.reason} You left with ${parting.terms.weeks} weeks' pay. Most people who last have been through it once, and the useful part is that you'll see it coming next time.`];
    if (fired) return ["Shown the door", "Everybody has one job that ended badly. The useful part is being able to say why."];
    const score = trust * 0.45 + form * 0.4 + level * 9 + extra;
    if (left) {
      const heading = !left.done ? "You'd handed nothing in, so nobody can say where it was heading." : score > 88 ? "You left as the one they'd have rung first." : score > 74 ? "You were on your way to a department of your own." : score > 60 ? "They'd have kept you, and given you harder things." : score > 46 ? "It was promising, and not yet proved." : "It hadn't come together yet.";
      return ["Resigned", `You went of your own accord, after ${left.months === 1 ? "one month" : `${left.months} months`}. ${heading}`];
    }
    if (finance) return FINANCE_ENDS.find(([from]) => score > from).slice(1);
    if (score > 88) return ["The one they'd ring first", "If this company needed someone to run a part of it tomorrow, your name would be said before the meeting began."];
    if (score > 74) return ["Ready for a department", "You'd be given people to look after, a budget, and somebody watching you closely for six months."];
    if (score > 60) return ["A trusted pair of hands", "They'd keep you, and give you harder things. You're asked for advice, and it's usually taken."];
    if (score > 46) return ["Promising, not yet proved", "You'd get another year. Whether you'd get a third depends on the two things at the bottom of this page."];
    return ["Still learning the trade", "You tried in public for five years, and that's more than most do. The next step isn't a bigger job, it's a better habit."];
  }

  /** The plain facts, for the page and for Claude. */
  function gather(run) {
    const { career, state, crew } = run;
    const results = career.state.results;
    const done = results.filter((r) => !r.skipped);
    const parts = run.finished().flatMap((w) => (w.result?.parts || []).map((p) => ({ ...p, title: w.title })));
    const share = (kind) => {
      const list = parts.filter((p) => p.kind === kind);
      return list.length ? { count: list.length, right: Math.round(mean(list.map((p) => p.score)) * 100) } : null;
    };
    const written = run.finished().filter((w) => w.result?.written && w.answer?.text);
    const asked = run.all().filter((w) => w.notes?.length).length;
    const regards = crew.people.map((p) => p.regard);
    const fired = state.phase === "fired";
    const rules = run.lessons.reckoning();
    const resigned = state.phase === "resigned";
    const [rank, meaning] = standing(career, fired || run.dismissed, run.dismissed ? null : state.parting, rules.points, resigned ? { months: state.month, done: done.length } : null, Boolean(run.finance)).map((text) => text.replace("five years", run.pace.span));
    return {
      rank, meaning, parting: state.parting && !run.dismissed ? { ...state.parting, signs: run.sidelined.state.ends.at(-1).signs } : null, fired: fired || Boolean(run.dismissed), resigned, title: career.title(), trust: Math.round(career.state.trust), months: state.month,
      average: Math.round(mean(done.map((r) => r.score))), done: done.length, skipped: results.filter((r) => r.skipped && !r.excused).length, excused: results.filter((r) => r.excused).length,
      best: done.slice().sort((a, b) => b.score - a.score || b.critical - a.critical).slice(0, 3), worst: done.slice().sort((a, b) => a.score - b.score).slice(0, 3),
      skills: career.skills(), trail: career.state.trail, moments: career.state.moments, promotions: career.state.promotions, reviews: career.state.reviews,
      sums: share("calc"), choices: share("pick"), orders: share("rank"), spots: share("spot"), writing: written.length ? Math.round(mean(written.map((w) => w.result.written.score))) : null,
      surprises: { count: results.filter((r) => r.surprise).length, average: Math.round(mean(results.filter((r) => r.surprise).map((r) => r.score))) },
      meetings: { count: state.meetings.length, average: Math.round(mean(state.meetings.map((m) => m.score))), silent: state.meetings.filter((m) => !m.answer).length },
      rules, flaw: run.blindspot.reveal(), chaired: state.chaired.filter((c) => c.score !== undefined).map((c) => ({ title: run.chairing.titleOf(c), score: c.score, came: c.came ?? null })),
      surely: run.surely?.() ?? null, asked, tips: state.tips.seen || 0, likers: regards.filter((r) => r > 15).length, critics: regards.filter((r) => r < -15).length, voices: run.voices(6), boss: Math.round(run.boss.regard), warnings: career.state.warnings.length, terms: state.terms.length,
    };
  }

  /** The bad days, if there were any, for whoever judges the whole. */
  function crisesOf(run) {
    const past = run.crises?.state.past ?? [];
    const cases = (run.sidelined?.state.cases ?? []).filter((c) => c.result);
    return `${past.length ? `\nCrises they handled: ${past.map((c) => `${c.title} (${c.score}/100${c.bites.length ? ", and part of the statement had to be taken back" : ""})`).join("; ")}.` : ""}${cases.length ? `\nAsked to help ease somebody out: ${cases.map((c) => c.result.told).join(" ")}` : ""}`;
  }

  /** What the record alone says needs work: the technical, then the way with people. */
  function lessons(d) {
    const technical = [];
    const personal = [];
    if (!d.done) return { technical: ["Nothing was handed in, so there's nothing to go by. Next time, finish one piece of work before you judge the job, or yourself."], personal: ["Ask one person one question in the first week. It's the cheapest thing you can do here."] };
    const known = d.skills.filter((s) => s.count > 1).sort((a, b) => a.average - b.average);
    if (known[0]) technical.push(`${known[0].name} was your weakest subject, at ${known[0].average} on average over ${known[0].count} pieces of work.${known[0].change > 8 ? " It was improving, though." : ""}`);
    if (d.sums && d.sums.right < 75) technical.push(`You got ${d.sums.right}% of the sums right. Most mistakes in business arithmetic are about what to divide by, so say it in words before you type it.`);
    if (d.writing !== null && d.choices && d.choices.right - d.writing > 15) technical.push("You often chose well and then didn't say why. A right answer without its reason can't be used by anybody else.");
    if (d.writing !== null && d.choices && d.writing - d.choices.right > 15) technical.push("Your reasoning was better than your conclusions. Before you decide, ask which of your own arguments you'd bet on.");
    if (!technical.length) technical.push("There's no single hole. The next gains are in the hardest questions, where two good things pull against each other.");
    if (d.asked < d.done * 0.2) personal.push(`You asked a colleague about only ${d.asked} of ${d.done} pieces of work. The people who knew were usually a few doors away.`);
    if (d.critics > d.likers) personal.push(`${d.critics} people here would rather not work with you, against ${d.likers} who would. It's usually about how one asks, and not what.`);
    if (d.meetings.silent > d.meetings.count * 0.3) personal.push(`You had nothing to say in ${d.meetings.silent} of ${d.meetings.count} meetings. One prepared sentence is enough.`);
    if (d.surely?.count > 3 && Math.abs(d.surely.gap) > 12) technical.splice(1, 0, d.surely.say);
    if (d.skipped > 4) personal.push(`${d.skipped} pieces of work were never handed in, and nobody was told. A short 'I can't' costs far less.`);
    if (d.surprises.count > 3 && d.surprises.average < 55) personal.push("Under time pressure you guessed. The clock was usually long enough to ask two people.");
    if (!personal.length) personal.push(d.tips > 2 ? "People told you things that they needn't have. Keep being somebody it's safe to tell." : "People were glad to work with you. The next step is to disagree with them, and keep it that way.");
    return { technical: technical.slice(0, 3), personal: personal.slice(0, 3) };
  }

  /** The verdict: { data, words }. `words` are the CEO's, or the record's without Claude. */
  async function finalVerdict(run) {
    const data = gather(run);
    const words = { by: "record", letter: `${data.months >= run.pace.months ? `${run.pace.sentence}.` : data.months === 1 ? "One month." : `${data.months} months.`} ${data.done ? `You handed in ${data.done === 1 ? "one piece of work, and it was marked" : `${data.done} pieces of work, and they averaged`} ${data.average} out of 100.` : "You never handed anything in."} ${data.resigned ? data.meaning.slice(data.meaning.indexOf(". ") + 2) : data.meaning}`, pattern: "", ...lessons(data), next: [] };
    const claude = run.ask?.();
    if (claude) {
      try {
        const line = (r) => {
          const w = run.state.work[r.key]?.result?.written;
          return `${r.title} (${AREAS[r.area]}, quarter ${r.n}): ${Math.round(r.score)}${w?.better ? `. Could be better: ${w.better}` : ""}`;
        };
        const { text } = await claude([{ role: "user", content: `You are ${run.boss.name}, ${run.boss.job.title} of a small business software company. You are ${run.ceo.voice}. Your apprentice of ${data.months} months is ${data.parting ? "leaving by mutual consent, which wasn't mutual" : data.fired ? "being dismissed" : data.resigned ? "resigning early, of their own accord. Say what you make of the timing, without sulking" : "finishing their five years"}. Write the final verdict on them: honest, specific, useful to a person who wants to learn business.${run.finance ? ` They've spent the whole of it in your Finance department, as your own apprentice, across your desk. They want the finance that the owner of a business needs, and not an accountant's certificate, so say what you'd trust them to do with a business and a bank account of their own, and what you wouldn't yet. You talked in private ${run.finance.kept().length} times. Among the things you told them: ${run.finance.kept().slice(-6).map((k) => `"${k.text}"`).join(" ")}` : ""}

THE RECORD (marks out of 100)
Rank reached: ${data.title}. Overall: ${data.rank}. Average ${data.average} over ${data.done} pieces of work, ${data.skipped} never handed in.
Subjects: ${data.skills.filter((s) => s.count).map((s) => `${s.name} ${s.average}${s.change === null ? "" : ` (${s.change >= 0 ? "+" : ""}${s.change} from early to late)`}`).join("; ")}.
Sums right: ${data.sums?.right ?? "none"}%. Choices: ${data.choices?.right ?? "none"}%. Written reasoning: ${data.writing ?? "none"}. Surprise jobs against the clock: ${data.surprises.average} over ${data.surprises.count}. ${run.sureness?.() ?? ""}Speaking in meetings: ${data.meetings.average}, silent in ${data.meetings.silent} of ${data.meetings.count}.
By quarter: ${data.trail.map((t) => t.average).join(", ")}.
Best:\n${data.best.map(line).join("\n")}
Worst:\n${data.worst.map(line).join("\n")}
Moments: ${data.moments.slice(-14).map((m) => `Q${m.n}: ${m.text}`).join(" ")}${crisesOf(run)}
${data.rules.list.length ? `Rules they wrote for themselves, and how they kept them: ${data.rules.list.map((r) => `"${r.text}" (${r.kept === null ? "can't be told" : `kept ${Math.round(r.kept * 100)}%`}): ${r.why}`).join(" ")}\n` : ""}${data.chaired.length ? `Meetings they ran: ${data.chaired.map((c) => `${c.title}: ${c.score}${c.came === null ? "" : `, ${c.came} of 3 things done afterwards`}`).join("; ")}.\n` : ""}${run.aftermath?.all().length ? `Advice of theirs that was followed, and what came of it: ${run.aftermath.all().map((x) => `${x.title}: ${{ well: "worked", partly: "half worked", badly: "failed" }[x.how]}, a ${x.sound ? "sound" : "weak"} decision on the day`).join("; ")}.\n` : ""}Yearly reviews: ${data.reviews.map((r) => `${r.overall}. ${r.goal}`).join(" ")}

PEOPLE
They asked colleagues about ${data.asked} pieces of work. ${data.likers} of ${run.crew.people.length} like them, ${data.critics} don't.
${data.voices.map((v) => `${v.name}, ${v.title}: "${v.say}"`).join("\n")}

Find the pattern, not only the averages: how do they think, what do they reach for first, what do they miss? Say what it would mean in a real job. No flattery, no clichés.
Answer with one line of JSON and nothing else:
{"letter": "four to six sentences to them, in your voice", "pattern": "one or two sentences: how this person thinks, with an example", "technical": ["two or three things to work on in business knowledge, each with an example and how to practise it"], "personal": ["one to three things about dealing with people, each with an example and what to do"], "next": ["three concrete things to do in real life in the next month, such as something to read, ask or try"]}` }], { model: "claude-sonnet-5-6", modelTier: "default", effort: "medium", cache: false });
        const said = JSON.parse(text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1));
        const many = (list, or) => {
          const good = (Array.isArray(list) ? list : []).map((item) => clip(item, 420)).filter(Boolean).slice(0, 3);
          return good.length ? good : or;
        };
        if (clip(said.letter, 1400)) Object.assign(words, { by: "claude", letter: clip(said.letter, 1400), pattern: clip(said.pattern, 500), technical: many(said.technical, words.technical), personal: many(said.personal, words.personal), next: many(said.next, []) });
      } catch {
        // The record is enough.
      }
    }
    return { data, words, epilogue: EPILOGUE[run.ledger.history] };
  }

  Object.assign(globalThis, { finalVerdict });
}
