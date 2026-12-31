// Two scenes that nobody had in the diary: somebody at the player's desk with an odd question,
// and the worst morning in the company's life. What happens in them is decided in happenings.js
// and disaster.js.
{
  /** The tools come from scenes.js, which owns the page they're shown on. */
  function createUnplannedScenes({ root, show, hide, pressed, stage, portrait, effect }) {
    const focus = () => {
      root.querySelector(".row button").focus({ preventScroll: true });
      root.scrollTop = 0;
    };
    const card = (over, title, ...rest) => show("card", make("article", {}, make("p", { className: "over" }, over), make("h2", {}, title), ...rest));
    const grade = (score) => (score >= 65 ? "good" : score >= 42 ? "fair" : "poor");
    /** Buttons to choose from. Resolves to the id of the one pressed. */
    const buttons = (options, then) => make("div", { className: "ways" }, options.map(([id, label]) => make("button", { type: "button", onclick: () => then(id) }, label)));

    /** Something small and odd. It takes a minute, and nobody marks it. */
    async function happening(run, item, keep) {
      const s = run.happenings.scene(item);
      effect("paper");
      const k = await new Promise((resolve) => {
        card(run.ledger.nameOf(run.state.month), s.title, faceBadge(run, portrait, s.who), ...paragraphs(s.text), buttons(s.ways.map((label, n) => [n, label]), resolve));
        root.scrollTop = 0;
        root.focus(); // on nothing, so that nobody chooses by leaning on Enter
      });
      const out = run.happenings.answer(item, k);
      keep();
      const [end, done] = pressed("Back to work");
      card(s.title, out.label, make("p", {}, out.text), end);
      focus();
      await done;
      hide();
    }

    /** The morning after, a page at a time, and then a folding table in the yard. */
    async function calamity(run, keep) {
      const s = run.disaster.scene();
      effect("alarm");
      for (const [n, text] of s.pages.entries()) {
        const [row, on] = pressed(n < s.pages.length - 1 ? "Go on" : "Go out to the yard");
        card(s.over, n ? "" : s.title, make("p", { className: "lead" }, text), row);
        focus();
        await on;
      }
      const { line, put } = stage(run, "A folding table in the yard, nine in the morning", s.present);
      for (const { who, text } of s.lines) await line(who, text);
      await line(s.ask.who, s.ask.text, { wait: false });
      const pick = await new Promise((resolve) => {
        put(buttons(s.choices, resolve));
        root.focus();
      });
      const out = run.disaster.answer(pick);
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

    return { happening, calamity };
  }

  globalThis.createUnplannedScenes = createUnplannedScenes;
}
