// The table itself: what the two of you say, and what is put on the table. Words are free, and
// bind nobody. Only a formal offer counts, and only a formal offer can be accepted.
{
  /**
   * Play one sitting to its end. `stage` is the shared screen for talking to somebody (see
   * stage.js), `table` the talk itself (see negotiation.js). Resolves once it's over.
   */
  async function playHaggle({ stage, table, keep, effect = () => {}, practice = false }) {
    const { state: s, kase, them } = table;
    const { env } = s;
    const chief = table.chief ?? "CEO";
    const { worthOf, figuresIn } = tableParts;
    let price = ""; // what's typed and not yet said, kept from one turn to the next
    let extras = [];
    let open = false;

    const face = () => {
      const last = s.lines.findLast((l) => l.by === "them")?.face;
      return { happy: "They look pleased.", irritated: "They look annoyed.", upset: "They look unhappy.", startled: "They look taken aback." }[last] ?? null;
    };

    /** One turn: resolves to { say }, { accept } or { leave }. */
    function turn(note = "") {
      return new Promise((resolve) => {
        const words = make("textarea", { rows: 2, maxLength: 600, placeholder: "Say something. Enter says it", "aria-label": "What you say" });
        const figure = make("input", { type: "text", inputMode: "decimal", autocomplete: "off", value: price, "aria-label": `Your offer: ${kase.term}, in thousands of dollars`, oninput: () => { price = figure.value; sum(); } });
        const last = make("input", { type: "checkbox" });
        const boxes = env.trades.map((t) => {
          const box = make("input", { type: "checkbox", checked: extras.includes(t.id), onchange: () => { extras = env.trades.filter((_, n) => boxes[n].checked).map((x) => x.id); sum(); } });
          return box;
        });
        const total = make("p", { className: "sum", role: "status" });
        const read = () => {
          const value = readNumber(price, "$K");
          return value !== null && value > 0 ? value : null;
        };
        /** What it comes to, against the limit, as anybody could work out with a pencil. */
        function sum() {
          const value = read();
          if (value === null) return (total.textContent = "Type a figure, in thousands of dollars.");
          const worth = worthOf(env, { price: value, extras });
          const cost = extras.reduce((all, id) => all + env.trades.find((t) => t.id === id).cost, 0);
          const added = cost ? `, and ${figureOf(cost)} for what you're throwing in` : "";
          total.classList.toggle("over", !kase.own && worth < -1e-6);
          total.textContent = kase.own ? `${figureOf(value)} a year${added ? `, less ${figureOf(cost)} for what you give` : ""}. The letter says ${figureOf(env.limit)}.`
            : `${figureOf(value)}${added}. ${worth < -1e-6 ? `That's ${figureOf(-worth)} past the ${chief}'s limit.` : worth < 1e-6 ? `That's exactly at the ${chief}'s limit.` : `That's ${figureOf(worth)} better than the ${chief}'s limit.`}`;
          return null;
        }
        const offer = make("fieldset", { className: "offer", hidden: !open }, make("legend", {}, "A formal offer"),
          make("div", { className: "price" }, make("label", { className: "figure-in" }, make("span", {}, `${kase.term}: $`), figure, make("span", {}, "K")), total),
          make("div", { className: "extras" }, env.trades.map((t, n) => make("label", {}, boxes[n], make("span", {}, `${t.label} (${figureOf(t.cost)})`)))),
          make("label", { className: "final" }, last, make("span", {}, "It's my final offer. They'll take it or leave.")));
        const toggle = make("button", { type: "button", className: "plain", "aria-expanded": String(open), onclick: () => {
          open = !open;
          offer.hidden = !open;
          toggle.textContent = open ? "Only talk" : "Make an offer";
          toggle.setAttribute("aria-expanded", String(open));
          send.textContent = open ? "Offer it" : "Say it";
          (open ? figure : words).focus();
        } }, open ? "Only talk" : "Make an offer");
        const send = make("button", { type: "submit" }, open ? "Offer it" : "Say it");
        const trouble = make("p", { className: "alert", role: "status", hidden: !note }, note);
        const complain = (text) => {
          trouble.hidden = false;
          trouble.textContent = text;
        };
        let sure = false;
        const leave = make("button", { type: "button", className: "plain", onclick: () => {
          if (sure) return resolve({ leave: true });
          sure = true;
          leave.textContent = "Really leave, with no deal?";
          return undefined;
        } }, "Walk out");
        const form = make("form", { className: "haggle", onsubmit(e) {
          e.preventDefault();
          const text = words.value.trim();
          if (!open) return text ? resolve({ say: { text } }) : complain("Say something, or make an offer.");
          const value = read();
          if (value === null) return complain("There's no figure in that offer.");
          return resolve({ say: { text, offer: { price: value, extras: [...extras] }, final: last.checked } });
        } }, words, offer, trouble, make("div", { className: "row" }, send, toggle, make("button", { type: "button", className: "plain", onclick: () => resolve({ accept: true }) }, s.last ? "Yes: take it" : "Take their terms"), leave));
        // Said aloud, it's said. A formal offer still wants its figure, and a hand on the button.
        const it = stage.mic(words, { send: () => (open ? send.focus() : form.requestSubmit()) });
        words.addEventListener("keydown", (e) => {
          if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            if (!words.readOnly) form.requestSubmit();
          }
        });
        const cell = (label, text) => make("div", {}, make("small", {}, label), make("b", {}, text));
        const strip = make("div", { className: "terms" }, cell(s.last ? "Their last word" : "They're asking", table.describe(s.ask)), s.offer ? cell("Your last offer", table.describe(s.offer)) : null, cell(kase.own ? "The letter" : `The ${chief}'s limit`, figureOf(env.limit)));
        sum();
        stage.put(...[strip, face() ? make("p", { className: "note" }, face()) : null, it.node, form].filter(Boolean));
        stage.space(it);
        it.focus();
      });
    }

    if (!s.lines.length) {
      const text = table.begin();
      if (!practice) keep();
      await stage.line(them.id, text, { wait: false });
    } else await stage.line(them.id, s.lines.findLast((l) => l.by === "them").text, { wait: false });

    let note = "";
    while (!s.over) {
      const move = await turn(note);
      note = "";
      if (move.leave) table.leave();
      else if (move.accept) {
        table.accept();
        await stage.line(them.id, s.lines.at(-1).text);
      } else {
        stage.ponder(them.id);
        // Nobody answers at once. It also lets go of the Enter key, which would skip the reply.
        const [answer] = await Promise.all([table.say(move.say), new Promise((done) => setTimeout(done, 600))]);
        const { text, offer } = move.say;
        if (offer) open = false;
        else {
          // A figure said aloud isn't an offer, but it's probably about to be.
          const floated = figuresIn(text).find((n) => Math.abs(n - env.limit) < env.span * 3 && n > 0 && n !== env.limit);
          if (floated) {
            price = String(floated);
            note = "You've said a figure. It only binds anyone once you make it an offer.";
          }
        }
        if (answer.move === "yes") effect("hello");
        await stage.line(them.id, s.over ? settled(answer.text) : answer.text, { wait: Boolean(s.over), mood: { happy: "warm", irritated: "stern", upset: "stern", startled: "doubt" }[s.lines.at(-1).face] });
      }
      if (!practice) keep();
    }
    return s.over;
  }

  globalThis.playHaggle = playHaggle;
}
