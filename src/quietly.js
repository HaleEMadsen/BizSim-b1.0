// The pages on the computer for things that nobody says aloud: a head of department's quiet
// favour, and what to do about a message that may mean nothing. sidelined.js holds the rules.
{
  function createQuietly({ run, portrait, put, show, keep, effect }) {
    const drafts = new Map(); // answers begun, by case

    /** On the page of a message that might be a sign. */
    function sign(mail) {
      const item = run().sidelined.reply(mail.sign);
      if (!item) return;
      const box = make("section", { className: "sitting" });
      const fill = () => {
        if (item.reply) return box.replaceChildren(make("p", {}, make("b", {}, `You: ${SIGN_REPLIES.find((r) => r.id === item.reply).text}`)), make("p", {}, item.said));
        const open = item.m >= run().state.month - 1;
        box.replaceChildren(make("p", {}, open ? "It may mean nothing. What do you do?" : "That was a while ago. The moment for doing something about it has passed."), open ? make("div", { className: "choices" }, SIGN_REPLIES.map((r) => make("button", { type: "button", onclick: () => { run().sidelined.respond(mail.sign, r.id); effect("paper"); keep(); fill(); } }, r.text))) : "");
      };
      fill();
      put(box);
    }

    const row = (item) => make("li", {}, make("button", { type: "button", onclick: () => show("work", `ease:${item.n}`) }, make("b", {}, `A favour for ${item.cast.a.name}`), make("span", {}, "Private"), make("small", {}, item.status === "open" ? (item.due <= run().state.month ? "Due this month" : `Due ${run().ledger.nameOf(item.due)}`) : run().ledger.nameOf(item.m)), item.status === "open" ? null : make("i", { className: item.status === "missed" ? "urgent" : "done" }, item.status === "over" ? String(item.result.score) : item.status === "sent" ? "Answered" : "No answer")));
    const list = (open) => run().sidelined.state.cases.filter((c) => (c.status === "open") === open).reverse().map(row);

    /** The favour itself: who might know why, what to do about it, and how it ended. */
    function page(n) {
      const r = run();
      const item = r.sidelined.view(r.sidelined.state.cases[n]);
      put(make("button", { type: "button", className: "link", onclick: () => show("work") }, "← All work"), make("h2", {}, item.title), make("section", { className: "brief" }, still(item.cast.a) ? faceBadge(r, portrait, item.cast.a.id) : make("b", {}, item.cast.a.name), ...paragraphs(item.letter)));
      const heard = item.notes.length ? make("section", { className: "heard" }, make("h3", {}, "What people told you"), item.notes.map((note) => make("blockquote", {}, make("p", {}, note.say), make("footer", {}, `${note.name}, ${note.title}`)))) : null;
      if (item.status === "open") return answering(item, heard);
      if (item.status === "missed") return put(heard, make("p", {}, `You never answered. ${item.cast.a.first} took it as an answer.`));
      put(heard, make("section", {}, make("h3", {}, "What you did"), make("p", {}, item.chosen.text), item.text ? make("blockquote", {}, ...paragraphs(item.text)) : null, item.written?.remark ? make("p", {}, make("b", {}, `${r.boss.first}: `), item.written.remark) : null));
      if (item.status === "sent") return put(make("p", { className: "note" }, "How it ends, you'll hear in a month or two. That sort of thing never ends the same day."));
      put(
        make("div", { className: `mark ${item.result.score >= 65 ? "good" : item.result.score >= 42 ? "fair" : "poor"}` }, make("strong", {}, String(item.result.score)), make("span", {}, item.result.leaves ? `${item.cast.b.name} has left` : `${item.cast.b.name} is still here`)),
        make("section", {}, make("h3", {}, "How it ended"), make("p", {}, item.result.told)), make("section", { className: "view" }, make("h3", {}, "What was behind it"), make("p", {}, item.truth)),
        make("section", {}, make("h3", {}, "The roads you had"), make("div", { className: "parts" }, item.marks.map((c) => make("div", { className: `part ${c.points === 3 ? "right" : c.points === 2 ? "nearly" : "wrong"}` }, make("b", {}, `${c.text}${c.n === item.pick ? " (yours)" : ""}`), make("p", {}, c.why), c.points === 3 ? make("p", {}, "With this reason behind it, this was the wisest. With another, it might not have been.") : null)))),
      );
      return undefined;
    }
    const still = (who) => run().person(who.id)?.name === who.name;

    function answering(item, heard) {
      const r = run();
      const draft = drafts.get(item.n) ?? { pick: null, text: "" };
      drafts.set(item.n, draft);
      put(make("section", { className: "sitting" }, make("h3", {}, "Before you answer"), make("p", {}, "There's a reason behind this, and it isn't in the letter. These people may know it:"), make("ul", { className: "people" }, item.who.map((p) => make("li", {}, `${p.name}, ${p.title}. ${p.note}.${p.told ? " You've asked." : p.here ? "" : " Has left."}`)))), heard);
      const status = make("p", { className: "alert", hidden: true, role: "status" });
      const form = make("form", { onsubmit: async (e) => {
        e.preventDefault();
        if (draft.pick === null || !draft.text.trim()) {
          status.hidden = false;
          status.textContent = draft.pick === null ? "You haven't chosen anything yet." : `Say why, or what you'd write to ${item.cast.a.first}.`;
          return;
        }
        for (const field of form.elements) field.disabled = true;
        status.hidden = false;
        status.className = "alert thinking";
        status.textContent = "You read it through once more, and send it";
        effect("sent");
        await r.sidelined.answer(item.n, draft.pick, draft.text.trim());
        drafts.delete(item.n);
        keep();
        if (r === run() && form.isConnected) show("work", `ease:${item.n}`);
      } },
        make("fieldset", {}, make("legend", {}, "What do you do?"), item.courses.map((c) => make("label", { className: "choice" }, make("input", { type: "radio", name: "course", checked: draft.pick === c.n, onchange: () => (draft.pick = c.n) }), make("span", {}, c.text)))),
        make("fieldset", {}, make("legend", {}, make("label", { htmlFor: "course-why" }, "What do you say, and why this way?")), make("textarea", { id: "course-why", rows: 6, maxLength: 1600, value: draft.text, placeholder: "What you think is really going on, what your choice costs and whom, and what could come of it later.", oninput: (e) => (draft.text = e.target.value) })),
        status, make("div", { className: "row" }, make("button", { type: "submit" }, "Do it")));
      put(form);
    }

    return { sign, page, list };
  }

  globalThis.createQuietly = createQuietly;
}
