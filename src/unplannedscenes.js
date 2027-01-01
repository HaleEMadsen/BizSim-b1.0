// Scenes that nobody had in the diary: somebody at the player's desk with an odd question,
// somebody who has forgotten how to behave, and the worst morning in the company's life. What
// happens in them is decided in happenings.js, lapses.js and disaster.js.
{
  /** The tools come from scenes.js, which owns the page they're shown on. */
  function createUnplannedScenes({ root, show, hide, pressed, stage, portrait, effect }) {
    const focus = () => {
      root.querySelector(".row button").focus({ preventScroll: true });
      root.scrollTop = 0;
    };
    const card = (over, title, ...rest) => show("card", make("article", {}, make("p", { className: "over" }, over), make("h2", {}, title), ...rest));
    const grade = (score) => (score >= 65 ? "good" : score >= 42 ? "fair" : "poor");

    /** Something small and odd. It takes a minute, and nobody marks it. */
    async function happening(run, item, keep) {
      const s = run.happenings.scene(item);
      effect("paper");
      const own = await new Promise((resolve) => {
        card(run.ledger.nameOf(run.state.month), s.title, faceBadge(run, portrait, s.who), ...paragraphs(s.text), wordsBox({
          about: item, aloud: true, label: "What you say or do", placeholder: "What do you say, or do?", button: "Do it", busy: `${run.person(s.who).first} takes that in`, rows: 3, most: 500, then: resolve,
          send: (text) => run.own.take(text, { what: `${s.title}. ${s.text}`, ways: s.ways.map((label, id) => ({ id, text: label, then: s.then[id] })), back: "what comes of it, told to the player as \u201cyou\u201d: one to three short sentences, dry and particular" }),
        }));
        root.scrollTop = 0;
        root.querySelector(".own textarea").focus({ preventScroll: true });
      });
      const out = run.happenings.answer(item, own.id, own);
      keep();
      const [end, done] = pressed("Back to work");
      card(run.ledger.nameOf(run.state.month), s.title, make("blockquote", {}, make("p", {}, out.label), make("footer", {}, "You")), make("p", {}, out.text), end);
      focus();
      await done;
      hide();
    }

    /** Somebody has forgotten how to behave, and the player's there: see lapses.js. `source` is where it comes from, if not from there: see tokens.js. */
    async function lapse(run, item, keep, source = run.lapses) {
      const s = source.scene(item);
      const over = run.ledger.nameOf(run.state.month);
      const own = await new Promise((resolve) => {
        card(over, s.title, faceBadge(run, portrait, s.who), ...paragraphs(s.text), wordsBox({
          about: item, aloud: true, label: "What you say or do", placeholder: "What do you do, if anything?", button: "Do it", busy: "That takes a moment", rows: 3, most: 600, then: resolve,
          send: (text) => run.own.take(text, { what: `${s.title}. ${s.text}`, ways: s.ways, back: "what comes of it, told to the player as \u201cyou\u201d: one to three short sentences, dry and particular. Nothing explicit, and no joke at the expense of whoever it was done to" }),
        }));
        root.scrollTop = 0;
        root.querySelector(".own textarea").focus({ preventScroll: true });
      });
      const out = source.answer(item, own.id, own);
      keep();
      const [end, done] = pressed("Back to work");
      card(over, s.title, make("blockquote", {}, make("p", {}, out.label), make("footer", {}, "You")), ...paragraphs(out.text),
        out.lesson ? make("section", {}, make("h3", {}, "What to take from it"), make("p", {}, out.lesson)) : null,
        out.terms.length ? make("section", { className: "terms-new" }, make("h3", {}, "Words worth keeping"), make("dl", {}, out.terms.flatMap((term) => [make("dt", {}, term), make("dd", {}, GLOSSARY[term])]))) : null,
        end);
      focus();
      await done;
      hide();
    }

    /** The morning after, a page at a time, and then the one dry room. */
    async function calamity(run, keep) {
      const s = run.disaster.scene();
      effect("alarm");
      for (const [n, text] of s.pages.entries()) {
        const [row, on] = pressed(n < s.pages.length - 1 ? "Go on" : "Go to the one dry room");
        card(s.over, n ? "" : s.title, make("p", { className: "lead" }, text), row);
        focus();
        await on;
        if (!n) effect("dread");
      }
      const { line, ask, ponder } = stage(run, "The one dry room, nine in the morning", s.present);
      effect("gather");
      for (const { who, text } of s.lines) await line(who, text);
      await line(s.ask.who, s.ask.text, { wait: false });
      effect("heart");
      const text = await ask({ placeholder: "They're all looking at you. What do we do first? Enter says it" });
      ponder(s.ask.who);
      const own = await run.own.take(text, { what: `${s.title}, the morning after. ${s.pages.join(" ")}\nAround the table: ${s.lines.map((l) => l.text).join(" ")}\n${run.boss.first} asks the player: ${s.ask.text}`, ways: s.ways, back: "one or two short sentences to the player on what's right in it, and what it would cost" });
      const out = run.disaster.answer(own.id, own);
      keep();
      const [end, done] = pressed("Get to work");
      card(s.title, "What we do first",
        make("div", { className: `mark ${grade(out.score)}` }, make("strong", {}, String(out.score)), make("span", {}, "What you said")),
        make("div", { className: `part ${out.right ? "wrong" : "right"}` }, make("b", {}, out.given), make("p", {}, out.why), out.right ? make("p", {}, `What it was: ${out.right}. ${out.rightWhy}`) : null),
        make("section", { className: "brief" }, faceBadge(run, portrait, run.boss.id), make("p", {}, out.ceo)),
        out.terms.length ? make("section", { className: "terms-new" }, make("h3", {}, "Words worth keeping"), make("dl", {}, out.terms.flatMap((term) => [make("dt", {}, term), make("dd", {}, GLOSSARY[term])]))) : null,
        end);
      focus();
      await done;
      hide();
    }

    return { happening, calamity, lapse };
  }

  globalThis.createUnplannedScenes = createUnplannedScenes;
}
