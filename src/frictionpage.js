// The small frictions of the day on the screen: an assignment that was only half said, a figure
// that somebody else has, a colleague at your elbow, and two meetings at the same hour. What
// comes of any of it is decided in intent.js, waiting.js, interruptions.js and clashes.js.
{
  /** For the desk. `show(name, item)` turns to a page, and `badge` is a small face and name. */
  function createFrictionPage({ root, run: current, portrait, badge, show, keep, effect }) {
    /** What was asked and what they said, one under the other. */
    const exchange = (turns, name) => turns.map(({ ask, say }) => make("blockquote", {}, make("p", { className: "you" }, ask), make("p", {}, say), make("footer", {}, name)));

    /** An assignment that isn't clear yet: all there is to read, and a place to ask. */
    function vague(item) {
      const run = current();
      const { boss } = run;
      const { text, turns } = run.intent.view(item.key);
      const said = make("div", { className: "answers", "aria-live": "polite" }, exchange(turns, boss.name));
      const line = make("textarea", { rows: 3, maxLength: 500, "aria-label": `Write back to ${boss.first}`, placeholder: "Before you begin: what do you need to know?" });
      const send = make("button", { type: "submit" }, "Send");
      const form = make("form", {
        async onsubmit(e) {
          e.preventDefault();
          const words = line.value.trim();
          if (!words || line.disabled) return;
          line.disabled = send.disabled = true;
          effect("sent");
          const wait = make("p", { className: "thinking" }, `${boss.first} is writing`);
          said.append(wait);
          const answer = await run.intent.question(item.key, words);
          wait.remove();
          if (!answer) return;
          said.append(...exchange([{ ask: words, say: answer.say }], boss.name));
          keep();
          if (answer.clear) form.replaceChildren(make("div", { className: "row" }, make("button", { type: "button", onclick: () => show("work", item.key) }, "Read the whole of it")));
          else line.disabled = send.disabled = false;
          if (!answer.clear) line.value = "";
          form.querySelector("button, textarea")?.focus();
        },
      }, line, make("div", { className: "row" }, send));
      return [make("section", { className: "brief" }, badge(run, portrait, boss.id), make("p", {}, text)), make("p", {}, `That's all you've got. You can't do good work on it until you know what ${boss.first} wants it for.`), said, form];
    }

    /** A figure is missing, and somebody has it. */
    function waiting(item) {
      const run = current();
      const now = run.waiting.view(item.key);
      if (!now) return null;
      const { p, what, chased } = now;
      const say = make("div", { className: "answers", "aria-live": "polite" }, chased.map(({ say: text }) => make("blockquote", {}, make("p", {}, text), make("footer", {}, p.name))));
      const write = (how, label) => make("button", { type: "button", onclick: () => {
        const answer = run.waiting.chase(item.key, how, run.state.played);
        if (!answer) return show("work", item.key);
        effect("sent");
        keep();
        say.append(make("blockquote", {}, make("p", {}, answer.say), make("footer", {}, p.name)));
      } }, label);
      return make("section", { className: "owing" }, make("h3", {}, "You're waiting for a figure"), badge(run, portrait, p.id),
        make("p", {}, `You need to know ${what}, and ${p.first} hasn't said yet. You can start without it, or write, or go and see them.`),
        make("div", { className: "row" }, write("nudge", "A friendly reminder"), write("why", "Say what it's for, and when you need it"), write("boss", `Ask again, and copy in ${run.boss.first}`)), say);
    }

    // ---- somebody at your elbow

    const note = make("aside", { className: "elbow", hidden: true, role: "status" });
    root.append(note);
    let gone = null; // when the last words of it are to be put away
    function put(...nodes) {
      clearTimeout(gone);
      note.replaceChildren(...nodes);
      note.hidden = false;
    }
    function reply(how, p) {
      const run = current();
      // Nobody should lose their place because somebody wanted a chat.
      const text = run.interruptions.answer(how);
      keep();
      if (!text) return void (note.hidden = true);
      put(badge(run, portrait, p.id), make("p", {}, text), make("div", { className: "row" }, make("button", { type: "button", onclick: () => (note.hidden = true) }, "Back to it")));
      if (how !== "now") gone = setTimeout(() => (note.hidden = true), 6000);
    }
    /** Time at the computer. */
    function tick(dt) {
      const run = current();
      const news = run.disturb(dt);
      if (news === "comes") {
        const { p, ask } = run.interruptions.now();
        effect("hello");
        put(badge(run, portrait, p.id), make("p", {}, `\u201c${ask}\u201d`), make("div", { className: "row" }, [["now", "Of course"], ["later", "Give me ten minutes"], ["no", "Not now, sorry"]].map(([how, label]) => make("button", { type: "button", onclick: () => reply(how, p) }, label))));
      } else if (news === "goes") {
        note.hidden = true;
        keep();
      }
    }
    /** The player got up, or the page was closed. */
    function leave() {
      clearTimeout(gone);
      note.hidden = true;
      current()?.interruptions.leave();
    }

    return { vague, waiting, tick, leave };
  }

  /** For scenes.js: two things at the same hour, and what came of choosing. */
  function createClashScene({ root, show, hide, pressed, portrait, effect }) {
    return async function clash(run, item, keep) {
      const { title, moved, a, b, notes, ways, fill, c } = run.clashes.view(item);
      const over = make("p", { className: "over" }, `${run.ledger.nameOf(item.m)} · ${moved ? "A late change of plan" : "Two things at once"}`);
      const card = (p, text) => make("section", { className: "brief" }, faceBadge(run, portrait, p.id), make("p", {}, text));
      effect("paper");
      const own = await new Promise((resolve) => {
        show("card", make("article", {}, over, make("h2", {}, title), make("div", { className: "invited" }, card(a, notes[0]), card(b, notes[1])), make("p", {}, "You can't be in both. What do you do?"),
          wordsBox({
            about: item, aloud: true, label: "What you do about it", placeholder: "Where do you go, and what do you tell the other one?", button: "Do it", busy: "You make up your mind", then: resolve,
            send: (text) => run.own.take(text, { what: `${title}. Two things at the same hour.\n${a.name}: ${notes[0]}\n${b.name}: ${notes[1]}`, ways: ways.map((words, id) => ({ id, text: words, then: fill(c.ways[id][4]), points: c.ways[id][1] })), back: "what comes of it, told to the player as \u201cyou\u201d: one to three short sentences, dry and particular" }),
          })));
        root.scrollTop = 0;
        root.querySelector(".own textarea").focus({ preventScroll: true });
      });
      const out = run.clashes.settle(item, own.id, own);
      keep();
      const [row, done] = pressed("Back to work");
      show("card", make("article", {}, over, make("h2", {}, title), make("blockquote", {}, make("p", {}, own.text), make("footer", {}, "You")), make("p", {}, out.after), out.sore && make("p", {}, out.sore),
        make("div", { className: `mark ${out.score >= 65 ? "good" : out.score >= 42 ? "fair" : "poor"}` }, make("strong", {}, String(out.score)), make("span", {}, "How you handled it")),
        make("section", { className: "brief" }, faceBadge(run, portrait, run.boss.id), make("p", {}, out.lesson), out.best && make("p", {}, make("b", {}, "What I'd have done: "), `${out.best}.`)), row));
      root.querySelector(".row button").focus({ preventScroll: true });
      root.scrollTop = 0;
      await done;
      hide();
    };
  }

  Object.assign(globalThis, { createFrictionPage, createClashScene });
}
