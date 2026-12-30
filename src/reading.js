// Reading the room. After some quarterly meetings the CEO keeps the player back, and asks who
// really held the power and who was keeping something to themselves. The answer isn't marked at
// once. A few months later what people do shows who was right, and the CEO remembers what was
// said. A careless answer may also reach the person it was about.
{
  const HARSH = /\b(liars?|lying|lies|useless|idiots?|stupid|fools?|foolish|incompetent|snakes?|frauds?|hopeless|cowards?|pathetic|clueless|joke|weasels?|two-faced|manipulative|scheming|dishonest|crook)\b/i;
  const clamp = (x, low, high) => Math.max(low, Math.min(high, x));

  /** `run` is what a playthrough lends it: see run.js. `state` is plain data in the saved game. */
  function createReading(state, run) {
    Object.assign(state, { list: [], used: [], ...state });
    const { crew, boss } = run;
    const current = (item) => UNDERCURRENTS.find((u) => u.id === item.id);
    const keepName = (p) => ({ id: p.id, name: p.name, first: p.first, title: p.job.title });

    /** Put something under a quarter's meeting, or leave it alone. The same again if asked twice. */
    function weave(plan) {
      const { n } = plan;
      let item = state.list.find((x) => x.n === n);
      if (!item) {
        const d = run.roll(`reading-${n}`);
        const lately = state.list.at(-1);
        if (n < 2 || n > 19 || !d.chance(lately?.n === n - 1 ? 0.14 : 0.46)) return null;
        const seats = plan.present.map((id) => run.person(id)).filter((p) => p.job.rank === 3);
        // Nothing going on is the likeliest single thing, as it is in life.
        const u = d.weighted(UNDERCURRENTS, (x) => (x.id === "plain" ? 1.5 : 1) * (state.used.at(-1) === x.id ? 0.1 : state.used.includes(x.id) ? 0.5 : 1));
        const cast = Object.fromEntries(Object.entries(u.cast(seats, d, crew)).map(([part, p]) => [part, keepName(p)]));
        item = { k: state.list.length, n, m: n * 3, id: u.id, cast, script: d.int(0, u.lines.length - 1), ask: d.int(0, READING_ASKS.length - 1), status: "asked", lead: null, hid: null, text: "", result: null, due: Math.min(59, n * 3 + d.int(2, 4)) };
        state.list.push(item);
        state.used.push(u.id);
      }
      const lines = current(item).lines[item.script].map(([part, text]) => ({ who: item.cast[part].id, text: text(item.cast) }));
      // Just before the CEO settles the quarter's argument, where nobody is looking for it.
      const at = plan.settles ?? plan.lines.length;
      plan.lines.splice(at, 0, ...lines);
      plan.reading = item.k;
      return item;
    }

    /** The question, for when the others have left. */
    function ask(k) {
      const item = state.list[k];
      if (!item || item.status !== "asked") return null;
      return { k, title: "After the meeting", text: READING_ASKS[item.ask] };
    }

    const roles = (item, parts) => parts.map((part) => item.cast[part].id);
    /** `lead` and `hid` are ids, or null for nobody. Returns what the CEO says, which gives nothing away. */
    async function answer(k, { lead = null, hid = null, text = "", pass = false }) {
      const item = state.list[k];
      if (!item || item.status !== "asked" || item.busy) return null;
      const d = run.roll(`reading-reply-${item.n}`);
      if (pass) {
        item.status = "passed";
        return { say: d.pick(["Discreet. All right. But I did ask, you know.", "You don't want to say. That's an answer too, and I'll think about it.", "Fair enough. Next time, watch for me, would you?"]) };
      }
      item.busy = true;
      const u = current(item);
      const name = (id) => (id === null ? "nobody in particular" : run.person(id).name);
      const task = {
        title: "Reading the room", area: "people", brief: `After the quarterly meeting you asked your apprentice privately: "${READING_ASKS[item.ask]}"\nThis is part of what was said in it:\n${u.lines[item.script].map(([part, line]) => `${item.cast[part].name}: ${line(item.cast)}`).join("\n")}\nThey say that the one who really held the power was ${name(lead)}, and that the one keeping something back was ${name(hid)}.`,
        write: "What they noticed that made them think so. Judge whether they point to something that was said or done, whether they keep what they saw apart from what they guess, and whether they put it in a way that could be repeated without harm.",
        looks: ["something actually said or done|said|looked|asked|answer|paused|word|line|when|after", "a guess called a guess|seem|might|think|perhaps|sure|could|guess|impression", "no more than needed about anybody's character|because|but|though|fair"],
        ceo: u.tells,
      };
      let marked;
      try {
        marked = await run.judge({ task, x: {}, answer: { text }, ask: run.ask(), ceo: run.ceo, name: boss.name, situation: `${run.situation()} You don't know yourself whether they're right, so don't say. Your remark is only about how they've observed and how they put it.` });
      } finally {
        item.busy = false;
      }
      const words = marked.written.score / 100;
      Object.assign(item, { status: "said", lead, hid, text: String(text).slice(0, 900), words, remark: marked.written.remark, harsh: HARSH.test(text) });
      leak(item, d);
      return { say: marked.written.remark || d.pick(["Hm. I'll keep that in mind. We'll see.", "Interesting. I'd have said something else. We'll find out which of us is right.", "I hadn't noticed that. Leave it with me, and don't mention it to anyone."]) };
    }

    /**
     * Does it get out? It depends on the CEO's own discretion, on how it was put, and on who might
     * have been near the door. What they do about it depends on what they're like.
     */
    function leak(item, d) {
      const id = item.hid ?? (item.harsh ? item.lead : null);
      if (id === null) return;
      const p = run.person(id);
      const t = boss.traits;
      const listeners = crew.allies(p).filter((q) => q.job.rank >= 3 || crew.isAlly(q, boss));
      const odds = clamp(0.05 + (t.gossip - 50) / 260 + (50 - t.integrity) / 320 + (item.harsh ? 0.24 : 0) + listeners.length * 0.02 + (run.ceo.style === "showman" ? 0.1 : 0) + (run.blindSpot() === "charm" ? 0.05 : 0), 0.02, 0.6);
      if (d.chance(odds)) item.leaks = { id, name: p.name, m: Math.min(59, item.m + 1) };
    }

    /** Each month: what has got out, and what has come out. */
    function month(m) {
      for (const item of state.list) {
        if (item.leaks && !item.leaks.done && item.leaks.m <= m) heard(item);
        if (item.status === "said" && item.due <= m) surface(item);
      }
    }

    function heard(item) {
      item.leaks.done = true;
      const p = run.person(item.leaks.id);
      if (p.name !== item.leaks.name) return;
      const right = current(item).hid.some((part) => item.cast[part].id === p.id);
      const { neuroticism: nerves, integrity, gossip } = p.traits;
      // An honest one who was caught out may respect it. A thin-skinned one never will.
      const respects = right && !item.harsh && integrity > 58 && nerves < 55;
      crew.think(p, respects ? 4 : -(8 + nerves / 9 + (item.harsh ? 8 : 0) + (right ? 0 : 5)));
      crew.learn(p, item.harsh ? "They ran you down to the CEO behind your back, in plain words." : "They told the CEO privately that you were keeping something back.", null, 0, false, respects ? 1 : -4);
      if (gossip > 55 && !respects) for (const q of crew.allies(p)) crew.think(q, -5);
      run.post({
        from: p.id, subject: respects ? "What you told the CEO" : "I understand that you have views", kind: "note",
        text: respects ? `I hear that you told ${boss.first} I was holding something back in the quarterly meeting. I was. I'd rather have heard it from you, but you weren't wrong, and you weren't unkind about it. Next time, come to me first. I'd have told you.\n\n${p.first}`
          : nerves > 60 ? `Walls are thin here. I gather that you've been explaining me to ${boss.first}. In future, if you have something to say about me, you know where my desk is.\n\n${p.first}` : `A small thing. ${boss.first} quoted somebody to me yesterday, and it sounded a good deal like you. I shan't make anything of it. I only thought that you'd like to know I know.\n\n${p.first}`,
      });
      run.journal.incident({ kind: "leak", who: p, grave: respects ? 0 : 1, text: `What you'd said about ${p.name} in private to the CEO reached them. ${item.harsh ? "You'd put it harshly." : "You'd put it politely."}` });
    }

    function surface(item) {
      const u = current(item);
      const [leads, hids] = [roles(item, u.lead), roles(item, u.hid)];
      const right = { lead: leads.length ? leads.includes(item.lead) : item.lead === null, hid: hids.length ? hids.includes(item.hid) : item.hid === null };
      const score = Math.round(100 * (0.32 * right.lead + 0.34 * right.hid + 0.34 * item.words));
      const n = run.quarter();
      item.status = "out";
      item.result = { score, right, truth: u.truth(item.cast), tells: u.tells, n };
      const name = (id) => (id === null ? "nobody in particular" : item.cast[Object.keys(item.cast).find((part) => item.cast[part].id === id)]?.name ?? run.person(id).name);
      const both = right.lead && right.hid;
      run.learnTerms([{ bluff: "Information asymmetry", quiet: "Informal power", pact: "Pre-meeting", swallowed: "Pocket veto", plain: "Negativity bias" }[item.id]]);
      run.career.record({ key: `reading-${item.n}`, title: "Reading the room", area: "people", score, critical: 1, n, size: 1 });
      crew.think(boss, both ? 4 : right.lead || right.hid ? 1 : -1.5);
      if (both) run.career.moment(n, "good", `You read a meeting better than the CEO did. It took ${run.month() - item.m} months to prove it.`);
      run.post({
        from: boss.id, subject: "You remember that meeting", kind: "reading", reading: item.k,
        text: `In ${run.ledger.nameOf(item.m)} I asked you who really held the power in that room, and who was keeping something back. You said ${name(item.lead)}, and ${name(item.hid)}.\n\n${item.result.truth}\n\n${both ? "So you saw it, and I hadn't. I'll ask you again." : right.lead || right.hid ? "So you had half of it. That's more than I had at your age, and about what I had this time." : "So it was something else. Don't mind too much. I've sat with these people for years, and I didn't see it either."} What gave it away: ${u.tells.charAt(0).toLowerCase()}${u.tells.slice(1)}\n\n${boss.first}`,
      });
    }

    return { state, weave, ask, answer, month, pending: () => state.list.find((x) => x.status === "asked") ?? null, view: (k) => state.list[k] ?? null };
  }

  globalThis.createReading = createReading;
}
