// The page in the notebook that says how the player is getting on: by subject, by the sort of
// thinking, and lesson by lesson, with what shows it and what to read about it. See skills.js.
{
  const when = (n) => `year ${Math.ceil(n / 4)}, quarter ${((n - 1) % 4) + 1}`;
  const mark = (r) => `"${r.title}" (${Math.round(r.plain ?? r.score)})`;

  function skillsPage(run, { onBack, onClose }) {
    const { areas, ways, lessons, study } = skillsOf(run);
    const nodes = [
      make("header", {}, make("h2", {}, "How you're getting on"), make("button", { type: "button", className: "close", onclick: onClose, "aria-label": "Close the notebook" }, "×")),
      make("button", { type: "button", className: "link", onclick: onBack }, "← Today"),
    ];
    if (!areas.length) return [...nodes, make("p", {}, "Nothing yet. Hand something in, and this page begins.")];
    const row = (x, ...evidence) => make("li", { className: x.kind }, make("div", {}, make("b", {}, x.name), make("i", {}, x.word)), make("small", {}, x.early === undefined ? `${x.count} so far, around ${x.lately}` : `${x.early} before, ${x.lately} lately, over ${x.count}`), ...evidence.filter(Boolean).map((text) => make("p", {}, text)));

    nodes.push(make("h3", {}, "By subject"), make("ul", { className: "skills" }, areas.map((x) => row(x,
      x.best ? `Best lately: ${mark(x.best)}. Weakest: ${mark(x.worst)}.` : `So far: ${mark(x.worst)}.`,
      x.better && `What would have helped: ${x.better}`))));
    if (ways.length) nodes.push(make("h3", {}, "Whatever the subject"), make("ul", { className: "skills" }, ways.map((x) => row(x))));

    const part = (title, list, say) => list.length && nodes.push(make("h3", {}, title), make("ul", { className: "ideas" }, list.map((x) => make("li", {}, make("b", {}, x.name), make("p", {}, x.idea), make("small", {}, say(x))))));
    const missed = (x) => `Missed in ${x.missed.map((m) => `${mark(m)}, ${when(m.n)}`).join("; ")}.`;
    part("Lessons you still owe yourself", lessons.filter((x) => x.state === "open"), (x) => `${missed(x)} It may turn up again, and it won't introduce itself.`);
    part("Got right since", lessons.filter((x) => x.state === "once"), (x) => `${missed(x)} Then right in ${mark(x.since.at(-1))}, ${when(x.since.at(-1).n)}. Once could be luck.`);
    part("Learned", lessons.filter((x) => x.state === "learned"), (x) => `${missed(x)} Right ${x.since.length} times since.`);

    if (study.length) nodes.push(make("h3", {}, "Worth an evening outside the game"), make("ul", { className: "ideas" }, study.map((x) => make("li", {}, make("b", {}, x.name), x.clep && make("p", {}, `For the CLEP exam in ${x.clep[0]}. It comes under this part of it: ${x.clep[1]}.`), make("p", {}, `${x.read}${/[.!?]$/.test(x.read) ? "" : "."}`)))), make("p", { className: "note" }, "OpenStax textbooks are free, at openstax.org."));
    nodes.push(make("p", { className: "note" }, "All by the standards of your first year, so that you can compare. The CEO's marks get harder."));
    return nodes;
  }

  globalThis.skillsPage = skillsPage;
}
