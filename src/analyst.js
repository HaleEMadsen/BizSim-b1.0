// The Chief of Staff's analyst: a person of the player's own. Brief them, wait, check what
// comes back, and hand it in under your own name. How good they are is rolled like anyone's.
// So is how honest they are about what they aren't sure of. A good brief helps, and so does
// hearing afterwards what went wrong. Whatever the player misses, the player answers for.
{
  const WRITE = { model: "claude-haiku-5-5", modelTier: "quick", effort: "low", cache: false };
  const NAMES = [["Nadia Farouk", "woman"], ["Theo Lindgren", "man"], ["Beatrice Okoye", "woman"], ["Jasper Whitlock", "man"], ["Ingrid Castellanos", "woman"], ["Felix Marchetti", "man"], ["Harriet Boone", "woman"], ["Dominic Shaw", "man"]];
  const clip = (value, most) => (typeof value === "string" ? value.replace(/\s+/g, " ").trim().slice(0, most) : "");
  const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
  const settle = (value, x) => (typeof value === "function" ? value(x) : value);

  // What a brief ought to have in it.
  const BRIEF = [
    ["what it's for", /\b(so that|because|the CEO|board|decid|decision|purpose|used for|wants to|needs to|in order)\b/i],
    ["what 'done' looks like", /\b(one page|sentence|figure|number|recommend|list|table|answer|short|I want|I need|give me|format|draft)\b/i],
    ["where to look", /\b(workbook|finance|pack|files|books|report|ask|table|email|data|statement|customers?|source)\b/i],
    ["what to watch out for", /\b(careful|watch|check|make sure|don't|avoid|mistake|unit|thousand|twice|trap|beware|remember|note that)\b/i],
    ["what to do when stuck", /\b(if you're|stuck|unsure|not sure|come back|tell me|ask me|question|flag|say so|don't know)\b/i],
  ];
  function weighBrief(text) {
    const words = String(text).trim().split(/\s+/).filter(Boolean).length;
    const has = BRIEF.map(([name, test]) => ({ name, ok: words > 5 && test.test(text) }));
    const long = words > 220 ? 0.12 : 0; // nobody finds the point in an essay
    return { quality: clamp(has.filter((h) => h.ok).length / BRIEF.length * 0.8 + Math.min(1, words / 40) * 0.2 - long, 0, 1), missing: has.filter((h) => !h.ok).map((h) => h.name) };
  }

  /** `run` is what this needs of the game: see where run.js makes it. */
  function createAnalyst({ money = false, state, id, boss, career, crew, roll, live, ask, post, quarter, task }) {
    const chief = money ? "CFO" : "CEO";
    const me = () => state.analyst?.person ?? null;
    const jobs = () => state.analyst?.jobs ?? [];
    const jobFor = (key) => jobs().find((job) => job.key === key) ?? null;
    let writing = null; // the job being written up just now
    const busy = () => jobs().find((job) => job.status === "working") ?? null;

    /** They start on the first of the month after the player is made Chief of Staff, or FP&A Manager. */
    function hire() {
      if (state.analyst || career.state.level < (money ? 1 : 2)) return false;
      const d = roll("analyst");
      const [name, sex] = d.pick(NAMES.filter(([full]) => !crew.people.some((p) => p.name === full)));
      const person = createStranger({ dice: d, id, name, sex, title: money ? "Junior Analyst, Finance" : "Analyst to the Chief of Staff", age: "young", dept: "executive", lean: { openness: 5, extraversion: -5, conscientiousness: 8 } });
      // The careful tend to be the able ones, here as elsewhere.
      person.traits.competence = Math.round(clamp(person.traits.competence * 0.8 + person.traits.conscientiousness * 0.25, 5, 97));
      person.outside = false;
      state.analyst = { person, m: state.month, jobs: [], growth: 0 };
      post({ from: boss.id, subject: "Somebody of your own", kind: "note", text: money ? `A manager with nobody to manage is only an associate with a longer title. So as of today you have an analyst. ${name} starts this morning, and answers to you.\n\nYou'll find them on your computer, under Your analyst. The small jobs you may hand over, if you like. The spreadsheets you'll build yourself, because I want them in your hands and not only in your inbox. Say what a thing is for and what you want back. Then check it, line by line, before it comes to me: it arrives with your name on it, and I shan't ask whose sum it was.\n\nYou'll find that telling somebody how to do it takes longer than doing it. The first four times, anyway. I know this because of you.\n\n${boss.first}` : `A Chief of Staff who does everything alone is a very well-paid apprentice. So as of today you have an analyst. ${name} starts this morning, upstairs, and answers to you.\n\nYou'll find them on your computer, under Your analyst. Give them things. Tell them what it's for and what you want back. Then read what they send you, because it reaches me with your name on it, and I shan't ask whose sum it was.\n\nI don't know yet whether ${person.first} is any good. That's for you to find out, and partly for you to decide.\n\n${boss.first}` });
      return true;
    }

    /** Whether something can be handed over at all, and what an old hand would say about it. */
    function mayTake(key) {
      const work = state.work[key];
      if (!me() || !work || work.status !== "open" || jobFor(key)) return { ok: false, why: "" };
      const t = task(key);
      if (busy()) return { ok: false, why: `${me().first} is busy with something else.` };
      if (work.kind === "parley") return { ok: false, why: "Nobody else can sit in that chair for you." };
      if (work.kind === "board" || t.year || t.make || t.check || t.book) return { ok: false, why: "This one has to be made by whoever will be asked about it." };
      return { ok: true, why: t.lvl ? `The ${chief} sent this to you in confidence.` : work.critical > 2 ? `The ${chief} said that this one matters.` : "" };
    }

    const skill = () => {
      const { traits } = me();
      return clamp(traits.competence * 0.6 + traits.conscientiousness * 0.28 + state.analyst.growth, 0, 98) / 100;
    };
    const oops = (quality) => clamp(0.66 - skill() * 0.55 - quality * 0.22, 0.05, 0.62);

    function brief(key, text) {
      if (!mayTake(key).ok) return null;
      const { quality, missing } = weighBrief(text);
      const { traits } = me();
      const job = { key, m: state.month, brief: text.slice(0, 1600), quality, missing, status: "working", round: 1, left: Math.round(110 - traits.conscientiousness * 0.4 + live.between(0, 25)), slips: [], draft: null, note: "" };
      state.analyst.jobs.push(job);
      if (task(key).lvl) {
        career.state.trust = Math.max(0, career.state.trust - 2);
        crew.learn(boss, "They handed something you'd told them in confidence to their analyst.", null, 0, false, -3);
        crew.think(boss, -3);
        job.leaked = true;
      }
      return job;
    }

    /** Send it back with a comment. They get one more go at it. */
    function sendBack(key, comment) {
      const job = jobFor(key);
      if (!job || job.status !== "back" || job.round > 1 || busy()) return null;
      Object.assign(job, { status: "working", round: 2, comment: comment.slice(0, 800), left: Math.round(live.between(30, 60)) });
      return job;
    }

    const plainNumber = (value) => {
      const size = Math.abs(value);
      return String(Number(value.toFixed(size >= 100 ? 0 : size >= 10 ? 1 : 2)));
    };
    /** A wrong figure of the sort that people really produce. */
    function spoil(value, unit, d) {
      const digits = plainNumber(value).replace("-", "").split("");
      const swap = digits.findIndex((c, k) => /\d/.test(c) && /\d/.test(digits[k + 1] ?? "") && c !== digits[k + 1] && (k > 0 || digits[k + 1] !== "0"));
      const kinds = [
        [d.chance(0.5) ? value * d.between(1.12, 1.4) : value * d.between(0.66, 0.88), "took it from the wrong period, or divided by the wrong thing"],
        unit === "$K" || unit === "$" ? [value * (unit === "$K" ? 1000 : 0.001), "mixed up dollars and thousands"] : null,
        swap >= 0 ? [Number(digits.map((c, k) => (k === swap ? digits[k + 1] : k === swap + 1 ? digits[swap] : c)).join("")) * Math.sign(value || 1), "swapped two digits when copying it"] : null,
      ].filter((kind) => kind && plainNumber(kind[0]) !== plainNumber(value));
      const [wrong, how] = d.pick(kinds.length ? kinds : [[value + 3, "miscounted"]]);
      return [plainNumber(wrong), how];
    }

    /** What they make of it: right in places, and wrong in others, which they may or may not say. */
    function work(job) {
      const t = task(job.key);
      const d = roll(`analyst-${job.key}-${job.round}`);
      const p = oops(job.quality);
      const again = job.round > 1;
      const draft = again ? structuredClone(job.draft) : { calc: [], pick: null, rank: t.pile?.slice() ?? null, split: [], spot: [], text: "" };
      const before = job.slips;
      const slips = [];
      // The second time, what was pointed at gets looked at. The rest mostly doesn't.
      const pointed = (label) => {
        const comment = (job.comment || "").toLowerCase();
        return label.toLowerCase().split(/\W+/).some((word) => word.length > 4 && comment.includes(word)) || /\b(all|every|figures?|numbers?|sums?|again|recheck|re-check)\b/.test(comment);
      };
      const errs = (part, label) => (again ? before.some((s) => s.part === part) && d.chance(pointed(label) ? 0.18 : 0.72) : d.chance(p));
      (t.calc || []).forEach(([label, value, unit], k) => {
        const part = `calc${k}`;
        if (again && !before.some((s) => s.part === part)) return;
        const right = settle(value, t.x);
        if (!errs(part, label)) draft.calc[k] = plainNumber(right);
        else if (again) slips.push(before.find((s) => s.part === part));
        else {
          const [wrong, how] = spoil(right, unit, d);
          draft.calc[k] = wrong;
          slips.push({ part, label, how, given: wrong, right: plainNumber(right) });
        }
      });
      if (t.pick && (!again || before.some((s) => s.part === "pick"))) {
        const best = t.pick.findIndex((o) => o[1] === 3);
        if (!errs("pick", "recommendation choice decision")) draft.pick = best;
        else if (again) slips.push(before.find((s) => s.part === "pick"));
        else {
          const other = d.weighted(t.pick.map((o, k) => k).filter((k) => k !== best), (k) => t.pick[k][1] + 0.5);
          draft.pick = other;
          slips.push({ part: "pick", label: "The recommendation", how: t.pick[other][2], given: other, right: t.pick[best][0] });
        }
      }
      if (!again) {
        if (t.rank) {
          draft.rank = t.rank.items.slice();
          for (let k = 0; k < (p > 0.35 ? 3 : 1); k++) {
            const at = d.int(0, draft.rank.length - 2);
            [draft.rank[at], draft.rank[at + 1]] = [draft.rank[at + 1], draft.rank[at]];
          }
        }
        if (t.split) {
          draft.split = t.split.buckets.map(([, low, high]) => Math.round((low + high) / 2));
          draft.split[0] += 100 - draft.split.reduce((a, b) => a + b, 0);
        }
        if (t.spot) t.spot.rows.forEach(([text, wrong], k) => {
          const missed = Boolean(wrong) && d.chance(p);
          draft.spot[k] = Boolean(wrong) && !missed;
          if (missed) slips.push({ part: `spot${k}`, label: text, how: "didn't notice it", given: false, right: true });
        });
      }
      Object.assign(job, { draft, slips });
      job.note = cover(job, t, d);
    }

    /** The note on top. An honest one points at the weak spot. A confident one just says that it's done. */
    function cover(job, t, d) {
      const { traits } = me();
      const honest = (traits.integrity + traits.openness) / 200 + (job.missing.includes("what to do when stuck") ? 0 : 0.2);
      const asked = (t.calc || []).length + (t.pick ? 1 : 0) + (t.spot ? 1 : 0);
      if (job.round > 1) return d.pick(["I've been through it again, with your comments beside me. It's better.", "Changed what you marked. I left the rest as it was.", "You were right to send it back. I should have seen it."]);
      if (d.chance(honest)) {
        const real = job.slips[0];
        if (real && d.chance(0.75)) return `It's done, but I'm not certain of one thing: ${real.label.charAt(0).toLowerCase()}${real.label.slice(1).replace(/[.?]$/, "")}. I'd look at that before you use it.`;
        if (asked) return d.pick(["It's done. I think that it's right, but I'd be happier if you checked the working.", "Here it is. I did the figures twice, and got the same answer both times, for what that's worth."]);
      }
      return traits.extraversion > 52 || traits.neuroticism < 45 ? d.pick(["All done! Checked and double-checked. You can send it as it is.", "Here you go. Pretty straightforward, in the end."]) : d.pick(["Attached, as asked.", "Finished. Let me know if there's anything else.", "Done. I hope that it's what you wanted."]);
    }

    /** The draft in words. Claude writes it as they would; without it, it's short and plain. */
    async function prose(job) {
      const t = task(job.key);
      const { first, name } = me();
      const chosen = job.draft.pick === null ? null : t.pick[job.draft.pick];
      const sums = (t.calc || []).map(([label], k) => `${label}: ${job.draft.calc[k]}`);
      const plain = [chosen ? `I'd recommend this: ${chosen[0].charAt(0).toLowerCase()}${chosen[0].slice(1)}.` : "", sums.length ? `The figures behind it: ${sums.join("; ")}.` : "", chosen ? "It seemed the most sensible of the options, given what's in the brief." : "I've kept it short. The main point is that we should decide soon and say why."].filter(Boolean).join(" ");
      const claude = ask();
      if (!claude) return plain;
      const grade = skill() > 0.68 ? "You're good: clear, specific, and you mention what could go wrong." : skill() > 0.5 ? "You're decent: mostly clear, a little generic, and you leave out one consideration that matters." : "You're weak: vague, padded, a bit pompous, with one reason that doesn't follow.";
      try {
        const { text } = await claude([{ role: "user", content: `You are ${name}, a young analyst working for the ${money ? "FP&A Manager" : "Chief of Staff"} at a small business software company. Write a draft answer for them to check and hand to the ${chief}. ${grade}

WHAT THE ${chief} ASKED
${t.brief}${t.table ? `\n${t.table.map((row) => row.join(" | ")).join("\n")}` : ""}
${t.write || t.ask || "Explain the reasoning."}
HOW YOU WERE BRIEFED: ${JSON.stringify(job.brief)}${job.comment ? `\nYOUR FIRST DRAFT CAME BACK WITH THIS COMMENT: ${JSON.stringify(job.comment)}` : ""}
WHAT YOU CONCLUDED (use exactly this, even if you now doubt it): ${chosen ? `"${chosen[0]}".` : "your own view."} ${sums.join("; ")}
By nature you're somebody who ${Nature.describe(me())}, and it shows a little in how you write. ${job.missing.length > 2 ? "The brief was thin, so you had to guess what was wanted, and it shows." : "You follow the brief."}
Three to six sentences of plain prose, in the first person. No greeting, no headings, no mention of being an analyst. The words alone.` }], WRITE);
        return clip(text, 1600) || plain;
      } catch {
        return plain;
      }
    }

    /** Time passing. Returns the job when a draft lands, or null. */
    function tick(dt) {
      const job = busy();
      if (!job || writing === job || (job.left -= dt) > 0) return null;
      if (state.work[job.key]?.status !== "open") {
        job.status = "dropped";
        return null;
      }
      return deliver(job);
    }
    /** The draft, at once. `tick` calls it when their time is up. */
    async function deliver(job) {
      writing = job;
      work(job);
      job.draft.text = await prose(job);
      writing = null;
      if (state.work[job.key]?.status !== "open") {
        job.status = "dropped";
        return null;
      }
      job.status = "back";
      post({ from: id, subject: `${job.round > 1 ? "Second draft" : "Draft"}: ${state.work[job.key].title}`, kind: "draft", task: job.key, text: `${job.note}\n\n${me().first}` });
      return job;
    }

    /** Put their draft on the player's own page, to be mended and handed in. */
    function take(key) {
      const job = jobFor(key);
      if (!job || job.status !== "back") return null;
      const { paper, pasted, sure, assume } = state.work[key].draft ?? {};
      state.work[key].draft = { ...structuredClone(job.draft), ...(paper ? { paper } : {}), ...(pasted ? { pasted } : {}), sure: sure ?? null, assume: assume ?? "" };
      job.status = "taken";
      return state.work[key].draft;
    }

    /** It has been handed in: which of their mistakes went out under the player's name. */
    function handedIn(key, answer, score) {
      const job = jobFor(key);
      if (!job) return;
      if (job.status !== "taken") {
        job.status = "dropped"; // done without them, in the end
        return;
      }
      const still = (s) => (s.part === "pick" ? answer.pick === s.given : s.part.startsWith("calc") ? String(answer.calc?.[s.part.slice(4)] ?? "").trim() === s.given : !answer.spot?.[s.part.slice(4)]);
      job.missed = job.slips.filter(still);
      job.caught = job.slips.filter((s) => !still(s));
      Object.assign(job, { status: "done", score, n: quarter(), feedback: null });
    }

    const SAY = {
      credit: (p) => [`You told the ${chief} that ${p.first} did the work.`, `"Really? You said that?" ${p.first} looks two inches taller.`],
      coach: (p, job) => [`You went through it together, line by line.`, job.slips.length ? `"I see. I never thought to check that." ${p.first} has written it down.` : `"So it was right. I wasn't sure." It's worth knowing when you've got something right, too.`],
      nothing: (p) => ["You said nothing.", `${p.first} assumes that it was fine. Or that it was dreadful. They'll have settled on dreadful by Thursday.`],
      blame: (p) => [`You told the ${chief} that the mistakes were ${p.first}'s.`, `"It had your name on it," said the ${chief}. By lunchtime ${p.first} had heard about it.`],
    };
    /** What you tell them afterwards. It decides how good they'll be next time. */
    function feedback(key, how) {
      const job = jobFor(key);
      if (!job || job.status !== "done" || job.feedback) return null;
      const p = me();
      job.feedback = how;
      const wrong = job.slips.length;
      state.analyst.growth = clamp(state.analyst.growth + { credit: wrong ? 0.5 : 2, coach: wrong ? 5 : 2.5, nothing: 0, blame: -3 }[how], -12, 26);
      p.regard = clamp(p.regard + { credit: 9, coach: wrong ? 3 : 5, nothing: -2, blame: -18 }[how], -100, 100);
      if (how === "credit") crew.think(boss, 1);
      if (how === "blame") {
        career.state.trust = Math.max(0, career.state.trust - 3);
        crew.think(boss, -4);
        crew.learn(boss, "They blamed their own analyst for a mistake that went out under their name.", null, 0, false, -4);
        career.moment(quarter(), "bad", `You blamed ${p.name} for work that had your name on it. People remember who does that.`);
      }
      settleJob(job);
      return SAY[how](p, job);
    }

    /** One mark for having led somebody: the brief, the checking, and what you said afterwards. */
    function settleJob(job) {
      if (job.lead !== undefined) return;
      const caught = job.slips.length ? job.caught.length / job.slips.length : 1;
      const after = { coach: 1, credit: job.slips.length ? 0.55 : 1, nothing: 0.15, blame: 0 }[job.feedback] ?? 0.1;
      job.lead = Math.round(job.quality * 40 + caught * 35 + after * 25);
      career.record({ key: `led-${job.key}`, title: `Leading ${me().first}: ${state.work[job.key].title}`, area: "management", score: job.lead, critical: 1, n: quarter(), size: 1 });
    }
    /** Before the quarter closes, whatever was never talked over is settled as silence. */
    const settleAll = () => jobs().forEach((job) => job.status === "done" && !job.feedback && feedback(job.key, "nothing"));

    return { me, jobs, jobFor, busy, hire, mayTake, brief, sendBack, tick, deliver, take, handedIn, feedback, settleAll, weighBrief };
  }

  Object.assign(globalThis, { createAnalyst, weighBrief });
}
