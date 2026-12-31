// The screen for talking to people face to face: one of them large, the others along the
// table, what is said letter by letter, and a place to answer. It knows nothing about what
// the talk is for. Quarterly meetings, hard conversations and anything else held sitting
// down use it.
//
//   const stage = createStage({ root, person, portrait, title, present });
//   await stage.line(id, "Sit down, please.");           // they say it; the player moves on
//   const text = await stage.ask(id, { placeholder });   // the player's words, or null
//   stage.ponder(id);                                    // while somebody thinks
{
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /** `show(className, ...nodes)` puts it on the screen and `keys(handler)` hears the keyboard. */
  function createStage({ root, show, keys, person, portrait, title, present, you = null }) {
    const big = make("div", { className: "speaker" });
    const seats = make("div", { className: "seats" });
    const name = make("b", { className: "who" });
    const words = make("p", { className: "words", "aria-live": "polite" });
    const more = make("div", { className: "more" });
    show("meeting", make("div", { className: "wall" }, make("p", { className: "over" }, title), big), seats, make("div", { className: "speech" }, name, words, more));

    function face(id) {
      const p = id === "you" ? you : person(id);
      name.textContent = id === "you" ? "You" : `${p.name}, ${p.job.title}`;
      big.replaceChildren(portrait(id === "you" ? null : p));
      seats.replaceChildren(...present.filter((other) => other !== id).map((other) => {
        const node = portrait(person(other));
        node.title = person(other).name;
        return node;
      }));
    }

    /** One line, letter by letter, and on when the player says. */
    function line(id, text, { wait = true } = {}) {
      face(id);
      more.replaceChildren();
      words.classList.remove("thinking");
      // Read before? Then it's there at once, and there's a way on to whatever's new.
      const known = Skim.seen(text);
      if (!known || !wait) Skim.run(false);
      if (Skim.running()) {
        words.textContent = text;
        keys(null);
        return Promise.resolve();
      }
      return new Promise((resolve) => {
        let at = still || known ? text.length : 0;
        let timer = 0;
        const finish = () => {
          clearInterval(timer);
          at = text.length;
          words.textContent = text;
          if (!wait) {
            keys(null);
            resolve();
          } else {
            const next = make("button", { type: "button", className: "next", onclick: go }, "▼");
            next.setAttribute("aria-label", "Next");
            more.replaceChildren(next, ...(known ? [make("button", { type: "button", className: "skip", onclick: () => { Skim.run(true); go(); } }, "Skip what I've read")] : []));
            next.focus();
          }
        };
        const go = () => {
          if (at < text.length) return finish();
          keys(null);
          resolve();
        };
        keys((e) => {
          if (!["Enter", "NumpadEnter", "Space"].includes(e.code)) return;
          e.preventDefault();
          if (!e.repeat) go();
        });
        words.parentNode.onclick = () => (at < text.length ? finish() : null);
        words.textContent = "";
        root.focus();
        if (still || known) finish();
        else timer = setInterval(() => {
          at += 2;
          words.textContent = text.slice(0, at);
          if (at >= text.length) finish();
        }, 28);
      });
    }

    function ponder(id) {
      Skim.run(false);
      face(id);
      big.firstChild.classList.add("pondering");
      words.textContent = "";
      words.classList.add("thinking");
      more.replaceChildren();
      keys(null);
    }

    /**
     * The player's turn, with what was last said still on the screen. Resolves to their words,
     * or null if they press the other button, `other`.
     */
    function ask({ placeholder = "What do you say? Enter says it", say = "Say it", other = "Say nothing", most = 700 } = {}) {
      Skim.run(false);
      keys(null);
      return new Promise((resolve) => {
        const go = () => box.value.trim() && resolve(box.value.trim());
        const box = make("textarea", { rows: 3, maxLength: most, placeholder, "aria-label": "Your words", onkeydown: (e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); go(); } } });
        more.replaceChildren(box, make("div", { className: "row" }, make("button", { type: "button", onclick: go }, say), other && make("button", { type: "button", onclick: () => resolve(null) }, other)));
        box.focus();
      });
    }

    /** Anything else in the place where answers go. */
    const put = (...nodes) => more.replaceChildren(...nodes);
    return { face, line, ponder, ask, put };
  }

  globalThis.createStage = createStage;
}
