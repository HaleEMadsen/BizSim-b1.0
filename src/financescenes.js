// The screens that only the finance career has: a one-on-one across the CFO's desk, and
// something that comes up in the department. What happens in them is decided in finance.js.
{
  /** The tools come from scenes.js, which owns the page they're shown on. */
  function createFinanceScenes({ root, show, hide, pressed, stage, tense, portrait, effect }) {
    const focus = () => {
      root.querySelector(".row button").focus({ preventScroll: true });
      root.scrollTop = 0;
    };

    /** The CFO teaches, asks, listens, and takes questions. */
    async function oneOnOne(run, item, keep) {
      const { finance, boss } = run;
      const talk = finance.begin(item);
      effect("door");
      const room = stage(run, talk.title, [boss.id]);
      const { line, ponder, ask } = room;
      const about = `The one-on-one today, "${talk.title}". You asked: ${talk.ask}`;
      for (const text of talk.lines) await line(boss.id, text);
      await line(boss.id, talk.ask, { wait: false });
      const said = await ask({ placeholder: "Think aloud. It isn't marked. Enter says it" });
      ponder(boss.id);
      const [{ say, view }, { line: noticed }] = await Promise.all([finance.answer(item, said), run.followup.weigh(boss.id, talk.ask, said)]);
      keep();
      await hearOut(room, run, boss.id, noticed ?? say, { about, log: [{ by: "them", text: talk.ask }, { by: "you", text: said }], onSaid: keep });
      await line(boss.id, view);
      // Their answer stays on the screen, with room under it for the next question.
      await line(boss.id, "Now you. Ask me anything. About this, about the work, about the job.", { wait: false });
      for (let n = 0; n < talk.most; n++) {
        const text = await ask({ placeholder: n ? "Another question, if you have one. Enter asks it" : "Your question. Enter asks it", leave: n ? "That's all. Thank you" : "Nothing today. Thank you", nothing: true, most: 400 });
        if (text === null) break;
        ponder(boss.id);
        const reply = await finance.question(item, text);
        await hearOut(room, run, boss.id, reply.say, { about, log: [{ by: "you", text }], stay: !reply.over, onSaid: keep });
        if (reply.over) break;
      }
      const { keep: rule } = finance.close(item);
      keep();
      const [row, done] = pressed("Back to work");
      show("card", make("article", {}, make("p", { className: "over" }, `One-on-one with ${boss.name}`), make("h2", {}, talk.title), make("p", { className: "note" }, "Worth keeping:"), make("section", { className: "brief" }, faceBadge(run, portrait, boss.id), make("p", {}, rule)), make("p", { className: "note" }, "It's in your record, with the others."), row));
      focus();
      await done;
      hide();
    }

    /** Something that isn't in any textbook, and what the player does about it. */
    async function incident(run, item, keep) {
      const { finance, boss } = run;
      const s = finance.incident(item);
      const { line, ask, ponder } = tense(stage(run, s.place.charAt(0).toUpperCase() + s.place.slice(1), [s.who]));
      for (const text of s.lines.slice(0, -1)) await line(s.who, text);
      await line(s.who, s.lines.at(-1), { wait: false });
      const text = await ask({ placeholder: "What do you say, or do? Enter says it" });
      ponder(s.who);
      const own = await run.own.take(text, { what: `${s.title}. ${s.seen}\n${run.person(s.who).name} (${run.person(s.who).job.title}) says: ${s.lines.join(" ")}`, ways: s.ways.map(([label, points, then], id) => ({ id, text: label, then, points })), back: "what comes of it, told to the player as \u201cyou\u201d: one to three short sentences, dry and particular" });
      const out = finance.settle(item, own.id, own);
      keep();
      const [row, done] = pressed("Back to work");
      show("card", make("article", {}, make("p", { className: "over" }, run.ledger.nameOf(run.state.month)), make("h2", {}, s.title), faceBadge(run, portrait, s.who), make("p", {}, s.seen), make("blockquote", {}, make("p", {}, own.text), make("footer", {}, "You")), make("p", {}, out.after),
        make("div", { className: `mark ${out.score >= 65 ? "good" : out.score >= 42 ? "fair" : "poor"}` }, make("strong", {}, String(out.score)), make("span", {}, "How you handled it")),
        make("section", { className: "brief" }, faceBadge(run, portrait, boss.id), make("p", {}, out.lesson), out.best ? make("p", {}, make("b", {}, "What I'd have done: "), out.best) : null),
        out.terms?.length ? make("dl", {}, out.terms.flatMap((term) => [make("dt", {}, term), make("dd", {}, GLOSSARY[term] ?? "")])) : null, row));
      focus();
      await done;
      hide();
    }

    return { oneOnOne, incident };
  }

  globalThis.createFinanceScenes = createFinanceScenes;
}
