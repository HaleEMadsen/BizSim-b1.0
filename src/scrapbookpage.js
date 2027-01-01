// The scrapbook on the player's computer: cuttings, glued in. What goes in it is decided in scrapbook.js.
{
  const when = (n) => `Year ${Math.ceil(n / 4)}, quarter ${((n - 1) % 4) + 1}`;

  /** The page, as nodes. `open(link)` goes to the work that a cutting came from. */
  function scrapbookPage(run, { open }) {
    const { best, worst, habits, rules, moments } = scrapbookOf(run);
    const cutting = (kind) => (x) => {
      const inside = [make("small", {}, run.ledger.nameOf(x.m)), make("b", {}, x.title), x.score === null ? null : make("strong", {}, String(Math.round(x.score))), x.text ? make("p", {}, x.text) : null];
      return make("li", { className: kind }, x.link === null ? make("div", {}, ...inside) : make("button", { type: "button", onclick: () => open(x.link) }, ...inside));
    };
    const page = (title, list, kind, none) => [make("h3", {}, title), list.length ? make("ul", { className: "cuttings" }, list.map(cutting(kind))) : make("p", { className: "note" }, none)];
    const changed = habits.length || rules.length;
    return [
      ...page("Best calls", best, "good", "None yet. They'll come."),
      ...page("Worst blunders", worst, "bad", "None yet. Give it time."),
      make("h3", {}, "Habits"),
      habits.length ? make("ul", { className: "moments" }, habits.map((x) => make("li", { className: { up: "good", down: "bad" }[x.kind] ?? "" }, make("b", {}, x.name), ` ${x.text}`))) : null,
      ...rules.map((x) => make("blockquote", {}, make("p", {}, x.quote), make("footer", {}, `On your own rules, at the year ${x.year} review`))),
      changed ? null : make("p", { className: "note" }, "Too early to say. It takes a few pieces of work to have a habit."),
      ...(moments.length ? [make("h3", {}, "Key moments"), make("ul", { className: "moments" }, moments.map((x) => make("li", { className: x.kind }, make("small", {}, when(x.n)), ` ${x.text}`)))] : []),
    ].filter(Boolean);
  }

  globalThis.scrapbookPage = scrapbookPage;
}
