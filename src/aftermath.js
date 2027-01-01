// What became of the player's advice. Now and then the CEO acts on something they handed in,
// and says so, or doesn't. Quarters later it comes back: what happened, why, and what to take
// from it. A good decision can turn out badly and a poor one well, and the player is told which
// it was, because that's the lesson. Only the project, the people and the player's name bear the
// marks. The company's figures are what they are.
{
  const THINK = { model: "claude-sonnet-5-6", modelTier: "default", effort: "low", cache: false };
  const clamp = (x, low, high) => Math.max(low, Math.min(high, x));
  const clip = (value, most) => (typeof value === "string" ? value.replace(/\s+/g, " ").trim().slice(0, most) : "");
  const MOST = 9; // in a whole career
  // Who would have had to carry it out, by subject.
  const CARRIERS = { finance: ["Controller"], law: ["Legal Counsel"], people: ["HR Lead"], market: ["Marketing Lead", "Sales Manager"], operations: ["Customer Success Lead", "Engineering Lead"], strategy: ["Product Manager", "Corporate Development Lead"], management: ["Office Manager", "Product Manager"], communication: ["Marketing Lead", "HR Lead"] };
  const HEAD = { finance: "cfo", law: "hr", people: "hr", market: "sales", operations: "coo", strategy: "coo", management: "hr", communication: "sales" };
  // In Finance, what's worth telling is written for each piece of work: FINANCE_AFTER in library/finance-outside.js.
  const lower = (text) => text.charAt(0).toLowerCase() + text.slice(1);
  // Answers that say what's so, and not what to do. There's nothing to go and carry out.
  const IDLE = /^(no\b|yes\b|fair\b|we're|we are|it's|it |they|that|neither|both|nothing|because|whichever|nobody|leave|do nothing|wait)/i;
  const ended = (text) => (/[.!?]$/.test(text) ? text : `${text}.`);

  /** `run` is what a playthrough lends it: see run.js. `state` is plain data in the saved game. */
  function createAftermath(state, run) {
    Object.assign(state, { list: [], ...state });
    const { crew, boss, career } = run;
    const { people } = crew;

    /**
     * Something has been handed in and marked. Perhaps the CEO goes and does it. Poor advice is
     * taken too, though seldom: a CEO in a hurry isn't a careful reader.
     */
    function consider(work, task) {
      const m = run.month();
      const n = run.quarter();
      const story = work.kind === "fin" ? FINANCE_AFTER[work.id] : null;
      if (!story && (!["lib", "twist"].includes(work.kind) || !task.pick || task.dispute || !Number.isInteger(work.answer?.pick) || !task.pick[work.answer.pick] || IDLE.test(task.pick[work.answer.pick][0]))) return null;
      const made = choice(task, work);
      if (state.list.length >= (run.light ? 6 : MOST) || m > 54 || state.list.some((x) => x.n === n)) return null;
      const d = run.roll(`act-${work.key}`);
      const { score } = work.result;
      // A CFO reads more carefully, has fewer pieces to choose from, and never does what's plainly wrong.
      if (story ? !made || made.points < 1 || score < 45 || !d.chance(score >= 75 ? 0.3 : 0.2) : !d.chance(score >= 75 ? 0.5 : score >= 55 ? 0.36 : score >= 30 ? 0.16 : 0)) return null;
      const carrier = run.holder(story?.who ?? d.pick(CARRIERS[work.area] ?? CARRIERS.management));
      const head = run.headOf(HEAD[work.area] ?? "coo");
      if (!carrier) return null;
      const item = {
        k: state.list.length, key: work.key, title: work.title, area: work.area, n, m, due: Math.min(58, m + d.int(4, 10)), announced: d.chance(0.45), told: null,
        by: { id: carrier.id, name: carrier.name, first: carrier.first, title: carrier.job.title }, head: { id: head.id, name: head.name, first: head.first },
        // How it stood on the day it was decided. What happens afterwards to anybody's opinion doesn't change that.
        advice: { points: made.points, score, asked: work.notes?.length ?? 0, cold: head !== boss && head.regard < -12 }, luck: d.between(-1, 1),
      };
      state.list.push(item);
      if (item.announced) work.result.used = item.k;
      return item;
    }

    /** What was settled on: the line that was picked or, for a spreadsheet, how well it held together. */
    function choice(task, work) {
      if (task.pick) {
        const [text, points, why] = task.pick[work.answer?.pick] ?? [];
        return text ? { text, points, sound: `The choice itself was sound. ${ended(why)}`, weak: `The choice had a weakness in it from the start. ${ended(why)} The stronger road was this one: \u201c${ended(task.pick.find((p) => p[1] === 3)[0])}\u201d` } : null;
      }
      const sums = (work.result.parts ?? []).filter((part) => part.kind === "check");
      if (!sums.length) return null;
      const right = sums.reduce((sum, part) => sum + part.score, 0) / sums.length;
      const worst = sums.slice().sort((a, b) => a.score - b.score)[0];
      return { text: "", points: right >= 0.85 ? 3 : right >= 0.65 ? 2 : right >= 0.4 ? 1 : 0, sound: "The sheet under it was right, and that's where it began.", weak: `There was a weak place in the sheet from the start: \u201c${lower(worst.label)}\u201d. Whatever's built on a figure like that leans the same way.` };
    }

    /** Why it went as it did, the weightiest reasons first: [{ id, by, text }]. `by` is above 0 if it helped. */
    function reasons(item, task, work) {
      const { advice, luck } = item;
      const { points } = advice;
      const made = choice(task, work);
      const missed = (work.result.written?.found ?? []).find((f) => !f.ok)?.label;
      const covered = (work.result.written?.found ?? []).filter((f) => f.ok).map((f) => f.label);
      const p = people[item.by.id];
      const gone = p.name !== item.by.name;
      const able = (p.traits.competence + p.traits.conscientiousness - 100) / 60;
      const list = [
        { id: "choice", by: (points - 1.6) * 0.27, text: points === 3 ? made.sound : made.weak },
        { id: "thinking", by: (advice.score - 62) / 130, text: advice.score >= 62 ? `You'd thought ahead${covered[0] ? `. One line in your note, on this, was needed: “${lower(covered[0])}”` : ", and it saved a week when things got difficult"}.` : `${missed ? `There was something that your note never got to: “${lower(missed)}”. Nobody else did either, until it mattered` : "Your note said what to do and hardly why, so when something unexpected came up nobody knew what you'd have wanted"}.` },
        { id: "people", by: gone ? -0.28 : able * 0.4, text: gone ? `${item.by.name}, who was running it, left halfway through, and it was handed over in an afternoon.` : able >= 0 ? `${item.by.name} ran it, and ran it well: a list, a date, and a call to anyone who was late.` : `${item.by.name} ran it, with too much else to do, and things were left lying. It needed somebody to ask after it every week, and nobody was told to.` },
        advice.cold ? { id: "politics", by: -0.3, text: `${item.head.name} was never for it, and never said so. The people it needed were always busy. If you'd gone to see ${item.head.first} before you handed it in, you'd have heard.` }
          : advice.asked ? { id: "asked", by: 0.16 + Math.min(2, advice.asked) * 0.05, text: "You'd asked around before you wrote it, so the people who had to do it weren't surprised by it. That's worth more than it sounds." }
            : { id: "asked", by: -0.1, text: "You hadn't asked anybody before you wrote it, so the people who had to do it met it for the first time as an order." },
        { id: "luck", by: luck * 0.62, text: work.kind === "fin" ? (luck > 0.35 ? "It had some luck, too. Nobody was ill, nobody left, and everything it hung on arrived in the right week." : luck < -0.35 ? "And it had bad luck. What went wrong there couldn't have been known on the day you wrote it." : "Luck hadn't much to do with it, either way.") : luck > 0.35 ? "It had some luck, too. A customer happened to ask for just that, in just that week." : luck < -0.35 ? "And it had bad luck. A supplier let us down in the week when it mattered, and nobody could've known it." : "Luck hadn't much to do with it, either way." },
      ];
      return list.sort((a, b) => Math.abs(b.by) - Math.abs(a.by));
    }

    const LESSONS = {
      goodluck: "It worked, and it was the wrong call. Don't learn from the result. If you'd made that choice ten times, you'd have regretted most of them.",
      badluck: "It failed, and I'd make the same choice tomorrow. Judge a decision by what you could know on the day, and not by how it turned out. Hardly anyone does.",
      choice: "Before you settle on a course, ask what would have to be true for the one you turned down to be better. Then go and see whether it is.",
      thinking: "Add one line to the end of whatever you recommend: what's most likely to go wrong, and what we'd do then. It's the line that people come back to.",
      people: "A recommendation without a name on it is a wish. Next time say who should run it, and what they ought to stop doing to make room.",
      politics: "Whoever can stop a thing quietly should hear of it first. It isn't flattery. It's finding out in March what you'd otherwise find out in June.",
      asked: "Ten minutes with whoever has to do the work is the cheapest part of any plan.",
      right: "Remember what you did here, because it's easy to forget when it goes well: you gave a reason, and the reason held.",
    };

    /** How it turned out: "well", "partly" or "badly", and all that there is to learn from it. */
    function outcome(item) {
      const work = run.work(item.key);
      const task = run.task(item.key);
      const why = reasons(item, task, work);
      const total = why.reduce((sum, r) => sum + r.by, 0);
      const how = total > 0.32 ? "well" : total > -0.12 ? "partly" : "badly";
      const sound = item.advice.points >= 2 && item.advice.score >= 58;
      // The reasons that pulled the way it went. When it went both ways, one of each.
      const toward = how === "well" ? why.filter((r) => r.by > 0.05) : how === "badly" ? why.filter((r) => r.by < -0.03) : [why.find((r) => r.by > 0.03), why.find((r) => r.by < -0.03)].filter(Boolean);
      const shown = (toward.length ? toward : why).slice(0, 3);
      // Whether it was right on the day is said every time, one way or the other.
      if (!shown.some((r) => r.id === "choice")) shown.push(why.find((r) => r.id === "choice"));
      const weak = why.filter((r) => r.by < -0.03 && r.id !== "luck")[0];
      const lesson = how === "well" ? (sound ? "right" : "goodluck") : sound && (!weak || (why[0].id === "luck" && why[0].by < 0)) ? "badluck" : weak?.id ?? "right";
      return { how, sound, why: shown, lesson: how === "partly" ? LESSONS[lesson].replace(/^It failed,/, "Half of it failed,") : LESSONS[lesson], chosen: choice(task, work).text, task, work, tale: work.kind === "fin" ? tale(FINANCE_AFTER[work.id], how) : null };
    }

    /** In Finance: what was done, and what happened then. */
    const tale = (story, how) => ({ did: story.did ?? "", happened: how === "partly" ? `${story.badly} So it's done about half of what you meant it to.` : story[how] });

    const TOLD = {
      well: (x, item) => `We did what you advised: \u201c${ended(x.chosen)}\u201d ${item.by.name} had it in hand, and it's done what we hoped. It isn't the sort of thing that shows in the accounts. It shows in people not complaining about it any more.`,
      partly: (x, item) => `We did what you advised: \u201c${ended(x.chosen)}\u201d About half of it came off. ${item.by.name} kept the half that worked and quietly dropped the rest. I've had worse halves.`,
      badly: (x, item) => `We did what you advised: \u201c${ended(x.chosen)}\u201d It hasn't worked. ${item.by.name} stopped it last week, and I agreed. It cost us some time and a little goodwill, and not much else.`,
    };

    /**
     * Before a quarter in which something comes back, have it told properly. Claude is given
     * what happened and why, and only puts it into words. Without Claude the plain words stand.
     */
    async function prepare(from, to) {
      const claude = run.ask();
      if (!claude) return;
      await Promise.all(state.list.filter((x) => !x.told && !x.words && x.due >= from && x.due <= to).map(async (item) => {
        const x = outcome(item);
        try {
          const { text } = await claude([{ role: "user", content: `You are ${boss.name}, ${boss.job.title} of a small business software company. You are ${run.ceo.voice}. ${run.situation()}
Some months ago your apprentice handed in a piece of work, and you acted on it. Now you tell them how it turned out, so that they learn from it.

WHAT YOU HAD ASKED
${x.task.brief}
WHAT THEY ADVISED
${x.chosen || "It's in their words below."}
In their words: ${JSON.stringify(String(x.work.answer.text ?? "").slice(0, 900))}

WHAT HAPPENED, which is settled and which you mustn't change
It went ${x.how === "partly" ? "half well and half badly" : x.how}. ${item.by.name} (${item.by.title}) carried it out.${x.tale ? `\n${x.tale.did ? `What you did: ${x.tale.did}.\n` : ""}What happened: ${x.tale.happened}` : ""}
Why, the weightiest first:
${x.why.map((r) => `- ${r.text}`).join("\n")}
On the day it was decided, the advice was ${x.sound ? "sound" : "weak"}, whatever came of it.
The lesson: ${x.lesson}

Tell it as a small, concrete story about this one project, with one or two details that fit what they advised. Speak to them directly. Keep every reason above, and keep it plain which part was the decision and which was luck or people. It was small: don't say that it moved the company's revenue, profit, headcount or share price, and give no figures for them.
Answer with one line of JSON and nothing else:
{"told": "what became of it, three or four sentences", "why": ["two or three reasons, one sentence each"], "lesson": "what to take from it, one or two sentences"}` }], THINK);
          const data = JSON.parse(text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1));
          const why = (Array.isArray(data.why) ? data.why : []).map((r) => clip(r, 300)).filter(Boolean).slice(0, 3);
          if (clip(data.told, 900) && why.length) item.words = { told: clip(data.told, 900), why, lesson: clip(data.lesson, 360) || x.lesson };
        } catch {
          // The plain words will do.
        }
      }));
    }

    /** The first of a month: whatever has come home. */
    function month(m) {
      for (const item of state.list) {
        if (item.told || item.due > m) continue;
        const x = outcome(item);
        const words = item.words ?? { told: x.tale ? `${ended(x.tale.did || `We did what you advised: \u201c${ended(x.chosen)}\u201d`)} ${x.tale.happened}`.replace("\u201d.", "\u201d") : TOLD[x.how](x, item), why: x.why.map((r) => r.text), lesson: x.lesson };
        delete item.words;
        item.told = { m, how: x.how, sound: x.sound, chosen: x.chosen, ...words };
        x.work.result.after = item.k;
        const n = run.quarter();
        // It moves what people think of them. It isn't marked again: the work was marked at the time.
        const by = { well: 1.6, partly: 0.3, badly: x.sound ? -0.2 : -1.2 }[x.how];
        career.state.trust = clamp(career.state.trust + by, 0, 100);
        const p = people[item.by.id];
        if (p.name === item.by.name) {
          crew.think(p, { well: 6, partly: 1, badly: -4 }[x.how]);
          crew.learn(p, { well: `Their idea about "${item.title}" was yours to carry out, and it worked.`, partly: `You had to carry out their idea about "${item.title}". Half of it worked.`, badly: `You had to carry out their idea about "${item.title}", and it failed on your watch.` }[x.how], null, 0, false, { well: 2, partly: 0, badly: -2 }[x.how]);
        }
        if (x.how === "well") career.moment(n, "good", `"${item.title}": ${boss.first} took your advice, and it worked.`);
        if (x.how === "badly") career.moment(n, x.sound ? "good" : "bad", `"${item.title}": ${boss.first} took your advice, and it failed. ${x.sound ? "It was the right call all the same." : "You learned why."}`);
        if (x.how !== "partly") run.buzz.stir({ key: `after-${item.k}`, text: `What the apprentice suggested about "${item.title}" ${x.how === "well" ? "was tried, and it worked" : "was tried, and it had to be stopped"}.`, heat: 1, you: true, about: [item.by.id] });
        run.post({ from: boss.id, subject: `What became of it: ${item.title}`, kind: "after", after: item.k, text: `${run.reign()?.m > item.m ? `This was before my time. It's in the file that ${run.reign().was} left me, and I thought you'd want to know.` : item.announced ? "You'll remember this one. I said that I'd use it." : "You may not know that I used this one. I ought to have said so at the time."}\n\n${words.told}\n\n${boss.first}` });
      }
    }

    const view = (k) => {
      const item = state.list[k];
      return item ? { ...item, ...(item.told ?? {}), given: item.m } : null;
    };
    /** For the verdict: everything that has come home. */
    const all = () => state.list.filter((x) => x.told).map((x) => view(x.k));

    return { state, consider, prepare, month, view, all, outcome: (k) => outcome(state.list[k]) };
  }

  globalThis.createAftermath = createAftermath;
}
