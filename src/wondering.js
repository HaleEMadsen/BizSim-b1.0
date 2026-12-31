// Two things that the computer shows about people and time: what the player thinks that a head
// of department is really after, with whatever they've got to go on, and what became of the
// advice that they gave months ago. See ambitions.js and aftermath.js.
{
  function createWondering({ run: current, put, keep, effect }) {
    const HEADS_OF = ["cfo", "coo", "sales", "hr"];

    /** On a head's page: closed until the player begins to wonder. */
    function about(p) {
      const run = current();
      const dept = HEADS_OF.find((id) => run.headOf(id) === p);
      if (!dept || p === run.boss) return;
      const { ambitions } = run;
      const box = make("details", { className: "wonder", open: ambitions.wondering(dept), ontoggle: () => { if (box.open && !ambitions.wondering(dept)) { ambitions.wonder(dept); keep(true); } } }, make("summary", {}, `What does ${p.first} really want?`));
      const result = make("div", { className: "brief", hidden: true, role: "status" });
      const body = make("div", {});
      const fill = () => {
        const { notes, mails } = ambitions.evidence(dept);
        const last = ambitions.raised(dept);
        const guess = make("select", { "aria-label": `What you think ${p.first} wants`, onchange: () => { ambitions.guess(dept, guess.value); keep(true); fill(); } }, make("option", { value: "", disabled: true, selected: !ambitions.view(dept) }, "I don't know yet"), ambitions.labels().map(([id, label]) => make("option", { value: id, selected: ambitions.view(dept) === id }, label)));
        body.replaceChildren(...[
          make("p", {}, `Perhaps only to do the job. Nobody else can see this page. Watch what gets protected and who gets the credit, and ask the people around ${p.first}, one at a time. It may get back.`),
          notes.length ? make("div", {}, make("h4", {}, "What you've been told"), notes.map((x) => make("blockquote", {}, make("p", {}, x.say), make("footer", {}, `${x.name}, ${x.title}. ${run.ledger.nameOf(x.m)}`)))) : null,
          mails.length ? make("div", {}, make("h4", {}, "What was sent to everybody"), make("ul", {}, mails.map((x) => make("li", {}, `\u201c${x.subject}\u201d, ${run.ledger.nameOf(x.m)}`)))) : null,
          !notes.length && !mails.length ? make("p", { className: "note" }, "Nothing to go on so far.") : null,
          make("label", { className: "guess" }, make("span", {}, "What I think"), guess),
          last?.text ? make("div", { className: "brief" }, make("b", {}, last.title), ...paragraphs(last.text)) : null,
          ambitions.ready(dept) ? make("div", {}, make("p", { className: "note" }, last ? "You've got something new since then." : "You could leave it at that. Most people do."), make("div", { className: "ways" }, ambitions.ways(dept).map(({ id, text }) => make("button", { type: "button", onclick() {
            const said = ambitions.raise(dept, id);
            if (!said) return;
            effect("paper");
            keep();
            fill();
            result.hidden = false;
            result.replaceChildren(make("b", {}, said.title), ...paragraphs(said.text));
          } }, text)))) : null,
        ].filter(Boolean));
        // Said once by the button, and kept above it when it's looked at again.
        if (last?.text) result.hidden = true;
      };
      fill();
      box.append(body, result);
      put(box);
    }

    const HOW = { well: "It worked", partly: "Half of it worked", badly: "It didn't work" };
    /** What became of a piece of advice, wherever it's shown. */
    const story = (x) => [
      make("p", {}, make("b", {}, `${HOW[x.how]}. `), x.told), make("h4", {}, "Why"), make("ul", {}, x.why.map((text) => make("li", {}, text))),
      make("p", {}, make("b", {}, x.sound ? "It was a sound decision on the day. " : "It was a weak decision on the day. "), x.lesson),
    ];
    /** On finished work: whether the CEO used it, and how it turned out. */
    function became(item) {
      const { aftermath, boss, ledger } = current();
      const { result } = item;
      if (result?.after !== undefined) {
        const x = aftermath.view(result.after);
        put(make("section", { className: `became ${x.how}` }, make("h3", {}, `What became of it, by ${ledger.nameOf(x.m)}`), ...story(x)));
      } else if (result?.used !== undefined) put(make("p", { className: "note" }, `${boss.first} is going to use this. You'll hear how it went, in time.`));
    }
    return { about, became, story };
  }

  globalThis.createWondering = createWondering;
}
