// The world outside the office, in small doses: now and then the CEO is on the telephone and
// waves the player in, or somebody has come in person. Four or so in a career, never in a month
// that has a drama of its own. And the trade press, which has a view on everything. None of it
// touches the company's results. The cases are in library/outside.js and library/trade.js.
{
  const clamp = (x, low, high) => Math.max(low, Math.min(high, x));

  /** `run` is what a playthrough lends it: see run.js. `state` is plain data in the saved game. */
  function createOutside(state, run) {
    Object.assign(state, { list: [], trade: [], ...state });
    const { crew, boss, career, ledger } = run;
    // The CFO's callers aren't the CEO's.
    const cases = run.light ? FINANCE_OUTSIDE : OUTSIDE;
    const caseOf = (item) => cases.find((c) => c.id === item.id);
    const paper = (item) => TRADE.find((t) => t.id === item.id);

    // Whoever may come. Their ids follow everybody else's, and there are always as many.
    const folk = cases.filter((c) => c.who).map((c, k) => {
      const [name, sex, title] = c.who;
      return createStranger({ dice: run.roll(`outside-${c.id}`), id: run.firstId + k, name, title, sex });
    });
    const find = (id) => folk.find((p) => p.id === id) ?? null;
    const visitorOf = (c) => (c.who ? folk.find((p) => p.name === c.who[0]) : run.directors[c.director]);

    function wordsFor(item) {
      const c = caseOf(item);
      const p = visitorOf(c);
      return { o: boss.first, x: c.who ? p.first : p.name, hr: run.headOf("hr").first, c: ledger.facts(item.m), $: dollars };
    }
    const say = (value, x) => (typeof value === "function" ? value(x) : value);

    // ---- when

    function visits(m) {
      for (const item of state.list) {
        if (item.status === "waiting" && item.m < m) item.status = "missed";
        // What came of it, a month or two later.
        if (item.status === "done" && item.back && item.back <= m) {
          item.back = null;
          run.post({ from: boss.id, subject: caseOf(item).kind === "call" ? "That telephone call" : `Our visitor, ${visitorOf(caseOf(item)).name}`, kind: "note", text: `${say(caseOf(item).after, wordsFor(item))}\n\n${boss.first}` });
        }
      }
      const n = ledger.quarterOf(m);
      const d = run.roll(`outside-${n}`);
      const last = state.list.at(-1);
      if (n < 2 || state.list.some((item) => item.n === n) || (last && n - last.n < 2) || state.list.length >= 6 || !d.chance(0.42)) return;
      if (ledger.placeOf(m) !== d.int(1, 3) || run.pacing.busy(m) || run.taken(m)) return;
      const c = ledger.facts(m);
      const kinds = state.list.map((item) => caseOf(item).kind);
      const choice = d.weighted(cases.filter((x) => !state.list.some((item) => item.id === x.id)), (x) => x.chance(c) * (run.seen.includes(`^${x.id}`) ? 0.15 : 1) * (kinds.at(-1) === x.kind ? 0.4 : 1));
      if (choice) state.list.push({ id: choice.id, kind: choice.kind, n, m, status: "waiting" });
    }

    function press(m) {
      for (const item of state.trade) if (item.ask && !item.told && item.back <= m) {
        item.told = true;
        const { ask, title } = paper(item);
        const said = item.words ? item.words.slice(0, 160).replace(/[.\s]+$/, "") : item.answer && TRADE_ANSWERS.find(([id]) => id === item.answer)[1].split(".")[0].toLowerCase();
        run.post({ from: boss.id, subject: `Remember \u201c${title}\u201d?`, kind: "note", text: `${!item.answer ? "I asked you about this one, and you never said." : item.answer === ask.best ? `You said \u201c${said}\u201d, and you were right.` : `You said \u201c${said}\u201d. I'd have said \u201c${ask.best}\u201d.`} ${ask.why}\n\nAnd this is how it went. ${ask.later}\n\n${boss.first}` });
        if (item.answer) career.state.trust = clamp(career.state.trust + (item.answer === ask.best ? 0.6 : -0.2), 0, 100);
      }
      if (m < 2) return;
      const d = run.roll(`trade-${m}`);
      if (!d.chance(0.36)) return;
      const [n, c] = [ledger.quarterOf(m), ledger.facts(m)];
      const lastAsk = state.trade.filter((item) => item.ask).at(-1)?.m ?? -4;
      const free = TRADE.filter((t) => !state.trade.some((item) => item.id === t.id) && n >= (t.q?.[0] ?? 1) && n <= (t.q?.[1] ?? 20) && (!t.fit || t.fit(c)));
      const wants = m - lastAsk >= 8 && m < 56;
      // What the CEO might have asked about is kept until there's room to ask.
      const t = d.weighted(free.filter((x) => !x.ask || wants), (x) => (run.seen.includes(`^${x.id}`) ? 0.2 : 1) * (x.ask ? 2.5 : 1));
      if (!t) return;
      const item = { id: t.id, m, ask: Boolean(t.ask) && wants, answer: null, told: false, back: m + d.int(2, 4) };
      state.trade.push(item);
      if (item.ask) run.post({ from: boss.id, subject: `Seen this? \u201c${t.title}\u201d`, kind: "trade", trade: t.id, text: `From the trade paper this morning:\n\n\u201c${t.title}. ${t.text}\u201d\n\nDoes it matter to us? One word will do. I'm in the car.\n\n${boss.first}` });
    }

    /** The first of a month. */
    function month(m) {
      visits(m);
      press(m);
    }

    // ---- the call, or the visit

    const pending = () => state.list.find((item) => item.status === "waiting") ?? null;
    /** Everything the screen needs: who's there, what's said, and what the player is asked. */
    function scene(item) {
      const c = caseOf(item);
      const x = wordsFor(item);
      const p = visitorOf(c);
      const who = { o: boss.id, x: p.id };
      const idOf = (key) => who[key] ?? run.headOf(key).id;
      const spoken = say(c.lines, x).map(([key, text]) => ({ who: idOf(key), text }));
      // Whoever audits the books may have seen what the player has only heard about.
      if (c.finds && item.status === "waiting") {
        const a = run.ambitions.hint(p, (h) => `There were payments under ${h.name} that nobody else had seen. \u201cI'm not saying anything. I'm saying that I noticed.\u201d`);
        if (a) item.hint = a.name;
      }
      if (item.hint) spoken.push({ who: p.id, text: `For instance, there are a few payments under ${item.hint} that nobody else had looked at. I'm not saying anything. I'm only saying that I noticed.` });
      const others = spoken.map((line) => line.who);
      return {
        title: c.title, kind: c.kind, place: say(c.place, x), visitor: p, lines: spoken,
        // On the telephone the other end can't be seen. Nobody but the CEO is in the room.
        present: c.kind === "call" ? [boss.id] : [...new Set([p.id, boss.id, ...others])],
        ask: c.kind === "call" ? { who: boss.id, text: c.ask } : { who: idOf(c.ask[0]), text: c.ask[1] },
        ways: c.pick ? c.pick.map(([text, points, then], id) => ({ id, text, then, points })) : null,
      };
    }

    /** The player answers: { pick } after a call, { text } to a visitor. Resolves to how it went. */
    async function answer(item, { pick = null, text = "", own = null }) {
      const c = caseOf(item);
      const n = run.quarter();
      const x = wordsFor(item);
      const p = visitorOf(c);
      const silent = c.pick ? pick === null : String(text).trim().length < 4;
      const out = { silent, remark: "", better: "", ceo: c.ceo, given: "", why: "", right: "", failed: null };
      if (c.pick) {
        const [chosen, best] = [c.pick[pick], c.pick.find((q) => q[1] === 3)];
        const right = Boolean(chosen) && (own?.points ?? chosen[1]) === 3;
        Object.assign(out, { score: chosen ? [22, 48, 70, 92][own?.points ?? chosen[1]] : 20, given: own?.text ?? chosen?.[0] ?? "", why: own?.back ?? chosen?.[2] ?? "", right: right ? "" : best[0], rightWhy: right ? "" : best[2] });
      } else if (silent) Object.assign(out, { score: 22, remark: "Everybody waited, and then somebody mentioned the weather." });
      else {
        const task = { brief: c.ask[1], title: c.title, looks: c.looks, ceo: c.ceo, area: c.area, write: "Said aloud, to a visitor's face. A few sentences at most." };
        const marked = await run.judge({ task, x: {}, answer: { text }, ask: run.ask(), ceo: { voice: run.ceo.voice, bar: career.bar?.(n) }, name: boss.name, situation: `${run.situation()} A visitor, ${p.name} (${p.job.title}), is in the room. What was said so far: ${say(c.lines, x).map(([key, words]) => `${key === "x" ? p.name : key === "o" ? boss.name : run.headOf(key).name}: ${words}`).join(" ")} Weigh the answer as something said on the spot.` });
        Object.assign(out, { score: marked.score, remark: marked.written.remark, better: marked.written.better, failed: marked.failed });
      }
      career.record({ key: `visit-${c.id}`, title: c.title, area: c.area, score: out.score, critical: 1, n, size: 1 });
      crew.think(boss, clamp((out.score - 55) / 18, -2, 2));
      if (c.kind === "visit" && out.score >= 85) career.moment(n, "good", `${p.name} came to see the ${run.ceo.job}, turned to you instead, and got a good answer.`);
      out.terms = run.learnTerms(c.terms);
      Object.assign(item, { status: "done", back: Math.min(60, item.m + run.roll(`back-${c.id}`).int(1, 2)), said: String(own?.text ?? text).slice(0, 600), score: out.score });
      return out;
    }

    // ---- the trade press

    /** The clippings so far, the newest first. */
    const clippings = () => state.trade.map((item) => ({ ...item, title: paper(item).title, text: paper(item).text })).reverse();
    /** What the player may still tell the CEO about one of them. */
    const mayAnswer = (id) => { const item = state.trade.find((x) => x.id === id); return Boolean(item?.ask && !item.answer && !item.told); };
    function reply(id, choice, own = null) {
      if (!mayAnswer(id) || !TRADE_ANSWERS.some(([x]) => x === choice)) return null;
      const item = state.trade.find((x) => x.id === id);
      item.answer = choice;
      if (own) item.words = own.text;
      item.back = Math.max(item.back, run.month() + 2);
      return (item.said = own?.back ?? "\u201cNoted. I'll tell you in a couple of months whether you were right. By then we'll know, and it's cheaper than asking a consultant.\u201d");
    }
    const answered = (id) => state.trade.find((x) => x.id === id) ?? null;

    /** For later careers: what has been used up. */
    const used = () => [...state.list, ...state.trade].map((item) => item.id);
    return { state, folk, find, month, pending, scene, answer, clippings, mayAnswer, reply, answered, used };
  }

  globalThis.createOutside = createOutside;
}
