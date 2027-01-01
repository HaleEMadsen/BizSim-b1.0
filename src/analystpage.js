// The player's analyst on the computer: whom they've got, what's out with them, and the parts
// of an assignment's page where it can be handed over, looked at, sent back or talked through.
{
  function createAnalystPage({ run, portrait, show, keep, effect }) {
    const name = () => run().analyst.me().first;
    const titleOf = (key) => run().state.work[key]?.title ?? "";
    const STATUS = { working: "Working on it", back: "Draft is in", taken: "With you", done: "Handed in", dropped: "Not used" };

    function page(put, heading) {
      const r = run();
      const p = r.analyst.me();
      if (!p) return put(...heading("Your analyst", "You haven't got one. Chiefs of Staff do."));
      const jobs = r.analyst.jobs().slice().reverse();
      put(...heading("Your analyst"), faceBadge(r, portrait, p.id), make("p", {}, `${p.first} works ${run().finance ? "two desks away" : "upstairs"} and does one thing at a time. To hand something over, open it under Work. Whatever comes back is a draft: check it, because it goes to ${r.boss.first} with your name on it.`));
      const owed = jobs.filter((job) => job.status === "done" && !job.feedback);
      if (owed.length) put(make("p", { className: "alert" }, `${p.first} hasn't heard how ${owed.length === 1 ? "one piece of work" : `${owed.length} pieces of work`} went. By the end of the quarter, silence will count as your answer.`));
      put(jobs.length ? make("ul", { className: "list" }, jobs.map((job) => make("li", {}, make("button", { type: "button", onclick: () => show("work", job.key) }, make("b", {}, titleOf(job.key)), make("span", {}, r.ledger.nameOf(job.m)), make("small", {}, job.lead === undefined ? "" : `Your leading: ${job.lead}`), make("i", { className: job.status === "back" ? "" : "done" }, job.status === "done" && !job.feedback ? "Say something" : STATUS[job.status]))))) : make("p", {}, "Nothing handed over yet."));
    }

    /** On an open assignment: hand it over, wait, or see what came back. */
    function panel(key) {
      const r = run();
      if (!r.analyst.me()) return null;
      const job = r.analyst.jobFor(key);
      const box = make("section", { className: "delegated" });
      if (!job) {
        const may = r.analyst.mayTake(key);
        if (!may.ok) return may.why ? make("p", { className: "note" }, may.why) : null;
        const words = make("textarea", { id: "brief", rows: 4, maxLength: 1600, placeholder: "What it's for, what you want back, where to look, what to watch out for, and what to do if they get stuck." });
        const open = make("button", { type: "button", onclick: () => {
          open.replaceWith(make("label", { htmlFor: "brief" }, `Your brief to ${name()}`), may.why ? make("p", { className: "alert" }, `${may.why} Think before you pass it on.`) : "", words, make("div", { className: "row" }, make("button", { type: "button", onclick: () => {
            if (!words.value.trim()) return words.focus();
            r.analyst.brief(key, words.value.trim());
            effect("sent");
            keep();
            show("work", key);
          } }, "Hand it over"), make("button", { type: "button", onclick: () => show("work", key) }, "Do it yourself")));
          words.focus();
        } }, `Give this to ${name()}`);
        box.append(open);
        return box;
      }
      if (job.status === "working") box.append(make("p", {}, `${name()} is working on ${job.round > 1 ? "a second draft" : "this"}. It takes a minute or two. Do something else meanwhile.`));
      if (job.status === "taken") box.append(make("p", { className: "note" }, `This began as ${name()}'s draft. Check it, mend it and hand it in.`));
      if (job.status === "back") {
        const t = r.task(key);
        const rows = [...(t.calc || []).map(([label], k) => [label, job.draft.calc[k] ?? ""]), ...(t.pick && job.draft.pick !== null ? [["Recommends", t.pick[job.draft.pick][0]]] : [])];
        const comment = make("textarea", { rows: 2, maxLength: 800, placeholder: "Say exactly what's wrong, or what you doubt", "aria-label": "Your comment on the draft" });
        box.append(make("h3", {}, `${name()}'s draft`), make("blockquote", {}, make("p", {}, job.note), make("footer", {}, r.analyst.me().name)), rows.length ? dataTable([["", "Draft"], ...rows]) : "", ...paragraphs(job.draft.text),
          make("div", { className: "row" }, make("button", { type: "button", onclick: () => { r.analyst.take(key); keep(); show("work", key); } }, "Put it on my page")),
          job.round > 1 ? "" : make("div", {}, comment, make("div", { className: "row" }, make("button", { type: "button", onclick: () => {
            if (!comment.value.trim()) return comment.focus();
            if (!r.analyst.sendBack(key, comment.value.trim())) return;
            keep();
            show("work", key);
          } }, "Send it back"))));
      }
      return box;
    }

    /** On work that has been marked: whose mistakes they were, and what to say about it. */
    function after(key) {
      const r = run();
      const job = r.analyst.me() && r.analyst.jobFor(key);
      if (!job || job.status !== "done") return null;
      const box = make("section", { className: "delegated" }, make("h3", {}, `${name()}'s part in it`));
      const list = (slips, verb) => slips.map((s) => make("li", {}, `${verb}: ${s.label.replace(/[.?]$/, "")}. ${s.part === "pick" ? s.how : `They ${s.how}.`}`));
      box.append(job.slips.length ? make("ul", {}, list(job.caught, "You caught this"), list(job.missed, "This got past you")) : make("p", {}, "There were no mistakes in the draft."),
        job.missing.length ? make("p", {}, `Your brief didn't say ${job.missing.slice(0, 3).join(", or ")}. People guess at what they aren't told.`) : make("p", {}, "Your brief said everything it needed to."));
      const say = make("div", { "aria-live": "polite" });
      if (job.feedback) box.append(make("p", { className: "note" }, `For how you led it: ${job.lead} out of 100.`));
      else {
        const give = (how, label) => make("button", { type: "button", onclick: () => {
          const said = r.analyst.feedback(key, how);
          keep();
          if (said) row.replaceWith(...said.map((text) => make("p", {}, text)), make("p", { className: "note" }, `For how you led it: ${job.lead} out of 100.`));
        } }, label);
        const row = make("div", { className: "row" }, give("coach", `Go through it with ${name()}`), give("credit", `Tell ${r.boss.first} it was ${name()}'s work`), give("nothing", "Say nothing"), job.slips.length ? give("blame", `Tell ${r.boss.first} whose mistakes they were`) : "");
        box.append(make("p", {}, `What do you do about ${name()}?`), row, say);
      }
      return box;
    }

    return { page, panel, after };
  }

  globalThis.createAnalystPage = createAnalystPage;
}
