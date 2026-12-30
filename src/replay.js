// After the five years are over: take one of the big decisions again, argue for the road not
// taken, and hear from the Oracle whether the case would have stood. One closed line on the
// last page, for whoever opens it. Nothing here changes the career that has been had.
{
  const quarterName = (n) => `Year ${Math.ceil(n / 4)}, quarter ${((n - 1) % 4) + 1}`;

  /** The strongest alternative to what was chosen: the best answer, or if they gave that, the runner-up. */
  function rivalOf(t, chosen) {
    const others = (t.pick ?? []).filter((_, k) => k !== chosen);
    return others.reduce((best, p) => (!best || p[1] > best[1] ? p : best), null);
  }

  /** The decisions that can be taken again: those with a choice in them that was made. */
  const again = (run) => run.finished().filter((w) => w.kind === "story" && run.task(w.key).pick && w.answer && run.task(w.key).pick[w.answer.pick]);

  function createReplay({ oracle }) {
    function section(run) {
      const works = again(run);
      if (!works.length) return null;
      const room = make("div", { className: "replay" });
      const choose = make("select", { "aria-label": "Which decision" }, make("option", { value: "" }, "Which one?"), works.map((w, k) => make("option", { value: k }, `${quarterName(w.id + 1)}: ${w.title}`)));
      choose.onchange = () => (choose.value === "" ? room.replaceChildren() : open(works[choose.value]));

      function open(w) {
        const t = run.task(w.key);
        const mine = t.pick[w.answer.pick];
        const rival = rivalOf(t, w.answer.pick);
        const text = make("textarea", { rows: 5, maxLength: 1600, placeholder: "The case for it: what it gains, what it costs, and what would have to be true.", "aria-label": "Your case for the other way" });
        const reading = make("div", { "aria-live": "polite" });
        const go = make("button", { type: "button", onclick: async () => {
          if (!text.value.trim()) return text.focus();
          go.disabled = true;
          reading.replaceChildren(make("p", { className: "thinking" }, "The Oracle is thinking"));
          const answer = await oracle.judge(run, { kind: "replay", item: { work: w, mine: mine[0], rival, text: text.value.trim() } });
          go.disabled = false;
          const later = run.stories[w.id]?.later;
          const points = (list, end) => list.map((p) => make("div", { className: "part" }, make("b", {}, p.what), make("p", {}, p.why), end && p.instead ? make("p", {}, p.instead) : null));
          reading.replaceChildren(make("p", {}, answer.verdict), ...points(answer.good), ...points(answer.awkward, true), make("p", {}, make("b", {}, "To keep: "), answer.lesson),
            ...(later ? [make("p", {}, make("b", {}, "What the company did: "), later[1])] : []), ...(answer.note ? [make("p", { className: "note" }, answer.note)] : []));
        } }, "Put the case");
        room.replaceChildren(make("p", {}, t.brief), make("p", {}, make("b", {}, "You chose: "), mine[0]), make("p", {}, make("b", {}, "Now argue for: "), rival[0]), text, make("div", { className: "row" }, go), reading);
      }
      return make("details", {}, make("summary", {}, "Take one decision again, and argue the other side"), choose, room);
    }
    return { section };
  }

  Object.assign(globalThis, { createReplay, replayParts: { rivalOf, again } });
}
