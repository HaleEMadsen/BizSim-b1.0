// The crisis file: a sheet beside the office with the clock of the day on it, what is known and
// from whom, and the next thing to decide. The player can walk off and ask people, and come
// back to it. Afterwards it says what was really so. crisis.js holds the rules.
{
  const STANCE = [["say", "We know this"], ["checking", "We're still checking"], ["leave", "Keep it in here"]];
  const span = (minutes) => (minutes < 60 ? `${minutes} min` : `${Math.floor(minutes / 60)} h ${String(minutes % 60).padStart(2, "0")}`);
  const grade = (score) => (score >= 65 ? "good" : score >= 42 ? "fair" : "poor");
  const WORDS = { say: "You stated it", checking: "You said it was being checked", leave: "You kept it in here" };

  /** How it went, for the file and for the computer. */
  function crisisReport(run, portrait, r) {
    const part = (state, ...nodes) => make("div", { className: `part ${state}` }, nodes);
    return [
      make("div", { className: `mark ${grade(r.score)}` }, make("strong", {}, String(r.score)), make("span", {}, `${span(r.clock)} from the first word to the last${r.late ? ". It was too long" : ""}`)), twoThings(takeaway({ written: r.written })),
      make("section", { className: "brief" }, faceBadge(run, portrait, run.boss.id), make("p", {}, r.reaction), make("p", {}, r.ceo)),
      make("section", {}, make("h3", {}, "By the evening"), r.echo.map(([who, text]) => make("p", {}, make("b", {}, `${who}: `), text)), r.bites.length ? make("p", {}, make("b", {}, "What came back: "), r.bites.join(" ")) : null),
      make("section", {}, make("h3", {}, "What you were told, and what was so"), make("div", { className: "parts" }, r.facts.map((f) => part(f.mark >= 0.7 ? "right" : f.mark >= 0.35 ? "nearly" : "wrong", make("b", {}, f.first), !f.right && !f.asked ? make("p", {}, make("b", {}, "In fact: "), f.truth) : null, make("p", {}, `${WORDS[f.stance]}. ${f.note}`))))),
      make("section", {}, make("h3", {}, "What you decided"), make("div", { className: "parts" }, r.picks.map((p) => part(p.points === 3 ? "right" : p.points ? "nearly" : "wrong", make("b", {}, `${p.title}: ${p.text}`), make("p", {}, p.why), p.points < 3 ? make("p", {}, `I'd have picked: ${p.best}.`) : null)))),
      make("section", {}, make("h3", {}, "What went out in the CEO's name"), make("blockquote", {}, ...paragraphs(r.text || "Nothing.")), r.written.remark ? make("p", {}, r.written.remark) : null,
        r.written.by === "skim" ? make("p", { className: "note" }, "The words were only checked for what they should mention, because Claude wasn't there to judge them.") : null),
      make("section", {}, make("h3", {}, "How it had happened"), make("p", {}, r.cause)),
      r.real ? make("section", { className: "view" }, make("h3", {}, "In real life"), make("p", {}, r.real)) : null,
      r.terms.length ? make("section", { className: "terms-new" }, make("h3", {}, "Words worth keeping"), make("dl", {}, r.terms.flatMap((term) => [make("dt", {}, term), make("dd", {}, GLOSSARY[term] ?? "")]))) : null,
    ].filter(Boolean);
  }

  function createWarroom({ panel, run: current, portrait, whereIs, places, keep, effect, onOpen, onClose }) {
    let run = null;
    let news = null; // what came of the last thing decided
    let done = null; // the result, once it's over
    let busy = false;
    let shown = "";

    const isOpen = () => !panel.hidden;
    function close() {
      if (panel.hidden) return;
      panel.hidden = true;
      run.crises.watching(false);
      onClose();
    }
    function open() {
      run = current();
      if (!run?.crises.view()) return;
      onOpen();
      [news, done] = [null, null];
      panel.hidden = false;
      fill();
      panel.focus();
    }

    /** Each frame: only the reporter's patience moves by itself. */
    function update() {
      if (panel.hidden || !run) return;
      const page = run.crises.view();
      const line = panel.querySelector(".countdown");
      const text = page?.ringing ? String(Math.ceil(page.ringing)) : "";
      if (text === shown || !line) return;
      shown = text;
      line.textContent = `They'll hang up in ${text} seconds.`;
    }
    /** The caller gave up while the player was thinking. */
    function missed() {
      news = { title: "They've hung up", text: "'The company did not respond to a request for comment.' It was the last line, and the one people remember." };
      if (isOpen()) fill();
    }

    const head = (title) => make("header", {}, make("h2", {}, title), make("button", { type: "button", className: "close", onclick: close, "aria-label": "Close the file" }, "×"));

    function fill() {
      const page = run.crises.view();
      if (done) {
        panel.replaceChildren(head(done.title), ...crisisReport(run, portrait, done), make("div", { className: "row" }, make("button", { type: "button", onclick: close }, "Back to work")), make("p", { className: "note" }, "It's kept on your computer, under Work. The Oracle (O) can go through it with you."));
        panel.scrollTop = 0;
        return;
      }
      if (!page) return close();
      run.crises.watching(true);
      const early = ["move", "turn", "say"].includes(page.step) && !run.state.crises.now.said;
      const nodes = [head(page.title), make("p", { className: `clock${page.late ? " late" : page.near ? " near" : ""}` }, make("b", {}, span(page.clock)), page.late ? " since it began, and people are drawing their own conclusions" : page.near ? " since it began. Outside, they're getting impatient" : " since it began")];
      if (news) nodes.push(make("section", { className: "omen", role: "status" }, make("b", {}, news.title), make("p", {}, news.text)));
      nodes.push(make(news ? "details" : "section", { className: "brief" }, news ? make("summary", {}, `What ${run.boss.first} said`) : faceBadge(run, portrait, run.boss.id), ...paragraphs(page.brief)));
      if (page.step === "say") nodes.push(...saying(page));
      else {
        const told = early ? [make("h3", {}, "What we've been told"), ...page.facts.map((f) => fact(f, page))] : [];
        // At the start, reading comes before deciding. Later on, something new has just come up.
        nodes.push(...(page.step === "move" ? [...told, deciding(page)] : [deciding(page), ...told]));
      }
      panel.replaceChildren(...nodes.filter(Boolean));
      panel.scrollTop = 0;
    }

    /** One thing that's been reported, and who could settle it. */
    function fact(f, page, extra = null) {
      const asker = f.ask && run.holder(f.ask);
      const by = run.holder(f.by);
      const at = asker && whereIs(asker);
      return make("div", { className: `fact ${f.sure}${f.changed ? " changed" : ""}` },
        make("p", {}, f.text), f.changed ? make("p", { className: "was" }, f.first) : null,
        make("small", {}, `${by?.name ?? f.by}, ${f.by}, ${f.says}`), extra,
        asker ? make("div", { className: "row" }, make("button", { type: "button", onclick: () => {
          if (!run.crises.learn(f.id, "ring")) return;
          news = null;
          const top = panel.scrollTop;
          effect("paper");
          keep();
          fill();
          panel.scrollTop = top;
        } }, `Ring ${asker.first} (${page.cost.ring} min)`), make("small", {}, at ? `${asker.name} would know for certain. Walk over to ${places[at]}, and it takes ${page.cost.ask}.` : `${asker.name} would know for certain, and isn't in the office.`)) : null);
    }

    function deciding(page) {
      const box = make("section", { className: "decide" }, make("h3", {}, page.ask), page.from !== undefined ? faceBadge(run, portrait, page.from) : null, page.says ? make("p", {}, page.says) : null, page.cause ? make("p", {}, page.cause) : null,
        page.bites?.map((text) => make("p", {}, text)), page.ringing ? make("p", { className: "countdown", "aria-live": "off" }, "") : null,
        page.step === "call" ? answering(page) : make("div", { className: "choices" }, page.choices.map(({ n, text }) => make("button", { type: "button", onclick: () => decide(n, text) }, text))));
      shown = "";
      return box;
    }
    /** To a reporter, in words that may be printed. */
    function answering(page) {
      const mine = run;
      const { now } = run.state.crises;
      return wordsBox({
        about: now, aloud: true, label: "What you say to the reporter", placeholder: "What do you say? It may be printed.", button: "Say it", busy: "You can hear them typing", rows: 3, most: 500,
        send: async (text) => {
          now.ringing = null; // they won't hang up on somebody who's talking
          return mine.own.take(text, { what: `In the middle of a crisis (${page.title}), a reporter is on the telephone. ${page.says}`, ways: page.ways, back: "one or two short sentences on how it will read in the paper" });
        },
        then: (own) => (mine === run && mine.state.crises.now === now && mine.crises.view()?.step === "call" ? decide(own.id, own.text, own) : fill()),
      });
    }
    function decide(n, text, own = null) {
      const out = run.crises.choose(n, own);
      if (!out) return;
      effect("paper");
      news = { title: text, text: out.why };
      if (out.over) done = out.result;
      keep();
      fill();
      panel.focus();
    }

    /** What's said for certain, what isn't, and the words. */
    function saying(page) {
      const { now } = run.state.crises;
      const box = make("textarea", { id: "statement", rows: 7, maxLength: 1600, value: page.text, placeholder: "In the CEO's voice. A few plain sentences.", oninput: (e) => { now.text = e.target.value; keep(true); } });
      const status = make("p", { className: "alert", hidden: true, role: "status" });
      const send = make("button", { type: "button", onclick: async () => {
        if (busy) return;
        if (box.value.trim().length < 12) {
          status.hidden = false;
          status.textContent = "Nothing on the page is a statement too, but not one that I can sign.";
          return box.focus();
        }
        busy = true;
        const mine = run;
        for (const field of panel.querySelectorAll("input, textarea, button:not(.close)")) field.disabled = true;
        status.hidden = false;
        status.className = "alert thinking";
        status.textContent = `${run.boss.first} is reading it`;
        const stance = Object.fromEntries(page.facts.map((f) => [f.id, now.stance[f.id] ?? "checking"]));
        effect("sent");
        const out = await run.crises.publish(stance, box.value.trim());
        busy = false;
        if (mine !== current()) return;
        news = { title: "It's out", text: `${out?.remark || "Read, signed and sent."}${out?.late ? " It took us longer than people could wait." : ""}` };
        keep();
        if (isOpen()) fill();
      } }, "Publish it");
      return [
        make("h3", {}, "What do we say?"), make("p", {}, `${run.boss.first} needs a statement to ${page.to}. For each of these, decide whether it goes out as certain, as still being checked, or not at all. Then write it.`),
        ...page.facts.map((f) => fact(f, page, make("div", { className: "stance", role: "radiogroup", "aria-label": f.text }, STANCE.map(([id, label]) => make("label", {}, make("input", { type: "radio", name: `stance-${f.id}`, checked: (now.stance[f.id] ?? "checking") === id, onchange: () => { now.stance[f.id] = id; keep(true); } }), make("span", {}, label)))))),
        make("h3", {}, make("label", { htmlFor: "statement" }, "The statement")), box, status, make("div", { className: "row" }, send),
      ];
    }

    panel.addEventListener("keydown", (e) => {
      e.stopPropagation();
      if (e.key === "Escape") close();
    });
    return { open, close, isOpen, update, missed };
  }

  Object.assign(globalThis, { createWarroom, crisisReport });
}
