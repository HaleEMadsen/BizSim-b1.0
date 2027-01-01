// The pages on the computer for things that nobody says aloud: a head of department's quiet
// favour, and what to do about a message that may mean nothing. sidelined.js holds the rules.
{
  function createQuietly({ run, portrait, put, show, keep, effect }) {

    /** On the page of a message that might be a sign. */
    function sign(mail) {
      const item = run().sidelined.reply(mail.sign);
      if (!item) return;
      const box = make("section", { className: "sitting" });
      const fill = () => {
        if (item.reply) return box.replaceChildren(make("p", {}, make("b", {}, `You: ${item.words ?? SIGN_REPLIES.find((r) => r.id === item.reply).text}`)), make("p", {}, item.said));
        const open = item.m >= run().state.month - 1;
        box.replaceChildren(make("p", {}, open ? "It may mean nothing. What do you do?" : "That was a while ago. The moment for doing something about it has passed."), open ? wordsBox({
          about: item, label: "What you do about it", aloud: true, placeholder: "Write back, or say what you do about it", button: "Do it", then: fill,
          send: async (text) => {
            const mine = run();
            const own = await mine.own.take(text, { what: `An email to the player from ${mine.person(mail.from).name}, which may mean that they're being eased out, or nothing at all. Subject: ${mail.subject}\n${mail.text}`, ways: SIGN_REPLIES });
            mine.sidelined.respond(mail.sign, own.id, own);
            effect("paper");
            keep();
          },
        }) : "");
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
      put(heard, make("section", {}, make("h3", {}, "What you did"), item.text ? make("blockquote", {}, ...paragraphs(item.text)) : make("p", {}, item.chosen.text), item.written?.remark ? make("p", {}, make("b", {}, `${r.boss.first}: `), item.written.remark) : null));
      if (item.status === "sent") return put(make("p", { className: "note" }, "How it ends, you'll hear in a month or two. That sort of thing never ends the same day."));
      put(
        make("div", { className: `mark ${item.result.score >= 65 ? "good" : item.result.score >= 42 ? "fair" : "poor"}` }, make("strong", {}, String(item.result.score)), make("span", {}, item.result.leaves ? `${item.cast.b.name} has left` : `${item.cast.b.name} is still here`)),
        make("section", {}, make("h3", {}, "How it ended"), make("p", {}, item.result.told)), make("section", { className: "view" }, make("h3", {}, "What was behind it"), make("p", {}, item.truth)),
        make("section", {}, make("h3", {}, "The roads you had"), make("div", { className: "parts" }, item.marks.map((c) => make("div", { className: `part ${c.points === 3 ? "right" : c.points === 2 ? "nearly" : "wrong"}` }, make("b", {}, `${c.text}${c.n === item.pick ? " (nearest to yours)" : ""}`), make("p", {}, c.why), c.points === 3 ? make("p", {}, "With this reason behind it, this was the wisest. With another, it might not have been.") : null)))),
      );
      return undefined;
    }
    const still = (who) => run().person(who.id)?.name === who.name;

    function answering(item, heard) {
      const r = run();
      put(make("section", { className: "sitting" }, make("h3", {}, "Before you answer"), make("p", {}, "There's a reason behind this, and it isn't in the letter. These people may know it:"), make("ul", { className: "people" }, item.who.map((p) => make("li", {}, `${p.name}, ${p.title}. ${p.note}.${p.told ? " You've asked." : p.here ? "" : " Has left."}`)))), heard);
      put(make("h3", {}, "What do you do, and why?"), wordsBox({
        about: r.sidelined.state.cases[item.n], aloud: true, label: "What you do, and why", placeholder: `What you do about it, what you'd say to ${item.cast.a.first}, and what you think is really going on.`, rows: 7, most: 1600, button: "Do it", busy: "You read it through once more, and send it", then: () => show("work", `ease:${item.n}`),
        send: async (text) => {
          effect("sent");
          const own = await r.own.take(text, { what: `${item.cast.a.name}, a head of department, wrote privately to the player: ${item.letter}`, ways: item.courses.map((c) => ({ id: c.n, text: c.text })) });
          await r.sidelined.answer(item.n, own.id, own.text);
          keep();
        },
      }));
    }

    return { sign, page, list };
  }

  globalThis.createQuietly = createQuietly;
}
