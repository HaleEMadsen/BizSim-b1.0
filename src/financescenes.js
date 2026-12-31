// The screens that only the finance career has: a one-on-one across the CFO's desk, something
// that comes up in the department, and the end of what has been built so far. What happens in
// them is decided in finance.js.
{
  /** The tools come from scenes.js, which owns the page they're shown on. */
  function createFinanceScenes({ root, show, hide, pressed, stage, portrait, effect }) {
    const focus = () => {
      root.querySelector(".row button").focus({ preventScroll: true });
      root.scrollTop = 0;
    };

    /** The CFO teaches, asks, listens, and takes questions. */
    async function oneOnOne(run, item, keep) {
      const { finance, boss } = run;
      const talk = finance.begin(item);
      effect("door");
      const { line, ponder, ask } = stage(run, talk.title, [boss.id]);
      for (const text of talk.lines) await line(boss.id, text);
      await line(boss.id, talk.ask, { wait: false });
      const said = await ask({ placeholder: "Think aloud. It isn't marked. Enter says it", other: "I don't know" });
      ponder(boss.id);
      const { say, view } = await finance.answer(item, said ?? "");
      await line(boss.id, say);
      await line(boss.id, view);
      for (let n = 0; n < talk.most; n++) {
        await line(boss.id, n ? "Anything else?" : "Now you. Ask me anything. About this, about the work, about the job.", { wait: false });
        const text = await ask({ placeholder: "Your question. Enter asks it", say: "Ask", other: n ? "That's all. Thank you" : "Nothing today. Thank you", most: 400 });
        if (text === null) break;
        ponder(boss.id);
        const reply = await finance.question(item, text);
        await line(boss.id, reply.say);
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
      const { line, put } = stage(run, s.place.charAt(0).toUpperCase() + s.place.slice(1), [s.who]);
      for (const text of s.lines.slice(0, -1)) await line(s.who, text);
      await line(s.who, s.lines.at(-1), { wait: false });
      const way = await new Promise((resolve) => {
        put(make("div", { className: "ways" }, s.order.map((k) => make("button", { type: "button", onclick: () => resolve(k) }, s.ways[k][0]))));
        root.focus(); // on nothing, so that nobody chooses by leaning on Enter
      });
      const out = finance.settle(item, way);
      keep();
      const [row, done] = pressed("Back to work");
      show("card", make("article", {}, make("p", { className: "over" }, run.ledger.nameOf(run.state.month)), make("h2", {}, s.title), faceBadge(run, portrait, s.who), make("p", {}, s.seen), make("blockquote", {}, make("p", {}, s.ways[way][0]), make("footer", {}, "You")), make("p", {}, out.after),
        make("div", { className: `mark ${out.score >= 65 ? "good" : out.score >= 42 ? "fair" : "poor"}` }, make("strong", {}, String(out.score)), make("span", {}, "How you handled it")),
        make("section", { className: "brief" }, faceBadge(run, portrait, boss.id), make("p", {}, out.lesson), out.best ? make("p", {}, make("b", {}, "What I'd have done: "), out.best) : null),
        out.terms?.length ? make("dl", {}, out.terms.flatMap((term) => [make("dt", {}, term), make("dd", {}, GLOSSARY[term] ?? "")])) : null, row));
      focus();
      await done;
      hide();
    }

    /** As far as the finance career goes for now. Resolves to true if they want the title screen. */
    async function paused(run) {
      const { career, boss, finance } = run;
      const [row, done] = pressed("Look back over my work", "Leave it for now");
      const works = run.finished().filter((w) => w.result).sort((a, b) => b.result.score - a.result.score);
      const review = career.state.reviews.at(-1);
      show("card", make("article", {}, make("p", { className: "over" }, "The end of year one"), make("h2", {}, career.title()),
        make("section", { className: "brief" }, faceBadge(run, portrait, boss.id), make("p", {}, career.state.level ? "You came here to learn how the money works, and you know more of it than half the people who approve it. Next year the questions get wider: not what happened, but what's going to, and who has to change their plans because of it. Go home. Come back when I've cleared you a bigger desk." : "A year. You're not where I'd hoped, and I'm not worried, because you know what you got wrong. We go again in January. Go home."), review ? make("p", {}, make("b", {}, "For next year: "), review.goal) : null),
        make("p", {}, "The FP&A Manager's stage isn't built yet. Your save is kept exactly here, and your career goes on from this month when it is."),
        make("div", { className: "tiles" }, [["Average mark", String(Math.round(career.form(200) ?? 0))], ["Handed in", String(works.length)], ["Trust", String(Math.round(career.state.trust))], ["One-on-ones", String(finance.kept().length)]].map(([name, value]) => make("div", {}, make("small", {}, name), make("b", {}, value)))),
        works.length > 1 ? make("p", {}, make("b", {}, "Your best: "), `${works[0].title}, ${works[0].result.score}. `, make("b", {}, "Worth doing again: "), `${works.at(-1).title}, ${works.at(-1).result.score}.`) : null, row));
      focus();
      const chosen = await done;
      hide();
      return chosen === 1;
    }

    return { oneOnOne, incident, paused };
  }

  globalThis.createFinanceScenes = createFinanceScenes;
}
