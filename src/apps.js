// What's on the office computer, and since when. It starts with five things, and the rest turn up
// over the first quarter, or as soon as there's a use for them. IT sends a line about each.
// An app that isn't listed here is there from the first day.
{
  // `by` is the month it comes at the latest, and `need` whether there's a use for it already.
  const working = (run, ...areas) => run.open().some((w) => areas.includes(w.area));
  const done = (run) => run.finished().filter((w) => w.status === "done").length;
  const LATER = {
    files: { name: "Files", by: 2, need: (run) => run.open().some((w) => run.task(w.key).papers?.length || run.task(w.key).make) || run.state.mail.some((x) => x.paper), what: "The company's own workbooks and reports. Look, copy, and don't worry: you can't break the originals. People have tried." },
    trail: { name: "In writing", by: 2, need: (run) => run.trouble.called().length > 0, what: "Somewhere to note what was said, and when. Legal asked me to give it to everybody." },
    money: { name: "My money", by: 2, need: () => false, what: "Your payslips, and what becomes of them. Nobody else here can open it. I can't either, before you ask." },
    record: { name: "My record", by: null, need: (run) => done(run) > 0, what: "Everything that you've handed in, and how it went." },
    scrapbook: { name: "Scrapbook", by: null, need: (run) => Boolean(globalThis.scrapbookOf?.(run.whole()).any), what: "The good days and the bad ones, glued in as they happen. I didn't choose the glue." },
    terms: { name: "Glossary", by: 3, need: (run) => done(run) > 1, what: "The words that everybody uses and nobody explains, as you come across them." },
    books: { name: "The books", by: 3, need: (run) => !run.finance && working(run, "finance"), what: "The company's figures on one page: what comes in, what goes out, and what's left." },
    sales: { name: "Customers", by: 3, need: (run) => !run.finance && working(run, "market"), what: "Who buys from us, who's about to, and who's stopped." },
    news: { name: "World news", by: 3, need: () => false, what: "What's going on outside the building. There's a good deal of it." },
    slides: { name: "Slides", by: null, need: (run) => run.podium.list.length > 0, what: "For when you've got to stand up and present something." },
  };

  /** `state` is plain data in the saved game: `on` is what has come, and `fresh` what hasn't been opened. */
  function createApps(state, { run, post, holder, month, old, atOnce = false }) {
    // A game from before this had them all.
    // A short game has no time to hand them out by degrees.
    state.on ??= atOnce ? Object.keys(LATER).filter((id) => LATER[id].by) : old ? Object.keys(LATER) : [];
    state.fresh ??= [];

    const has = (id) => !LATER[id] || state.on.includes(id);
    /** See what's due. `quiet` is for the first morning, when they're simply there. */
    function look(quiet = false) {
      const due = Object.keys(LATER).filter((id) => !has(id) && ((LATER[id].by && month() >= LATER[id].by) || LATER[id].need(run())));
      if (!due.length) return [];
      state.on.push(...due);
      if (quiet) return due;
      state.fresh.push(...due);
      const it = holder("IT Support");
      post({ from: it.id, kind: "note", light: true, subject: due.length > 1 ? "New on your computer" : `On your computer: ${LATER[due[0]].name}`, text: `I've put ${due.length > 1 ? "a few things" : "something"} on your desktop.\n\n${due.map((id) => `${LATER[id].name}. ${LATER[id].what}`).join("\n\n")}\n\n${it.first}` });
      return due;
    }
    /** It has been opened. Something that a message leads to is there from then on, whatever the calendar says. */
    function opened(id) {
      if (!has(id)) state.on.push(id);
      state.fresh = state.fresh.filter((x) => x !== id);
    }

    return { has, look, opened, fresh: (id) => state.fresh.includes(id) };
  }

  Object.assign(globalThis, { createApps, LATER_APPS: LATER });
}
