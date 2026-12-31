// A presentation on the computer: what's wanted, the slides, a card for the lectern, a
// rehearsal, and afterwards what became of it. See podium.js for the rules.
{
  const NAMES = { logic: "The argument", command: "Knowing your material", slides: "The slides", clarity: "Clarity", brevity: "Brevity" };
  const CARD = 300; // characters: a card, and not a script

  function createPodiumPage({ run, portrait, google, put, show, keep, onPodium }) {
    const held = new Map(); // slides already fetched, for as long as the page is open
    const keyOf = (item) => `${run().seed}/${item.id}`;
    let online = null;

    const when = (item) => (item.due <= run().state.month ? "Due this month" : `Due by the end of ${run().ledger.nameOf(item.due)}`);

    /** For the list of work: what's to come, and what has been. */
    function list() {
      const { podium, ledger } = run();
      const row = (item, note, tag, urgent) => make("li", {}, make("button", { type: "button", onclick: () => show("work", `podium:${item.id}`) }, make("b", {}, podium.titleOf(item)), make("span", {}, item.kind === "briefing" ? "A briefing" : "A presentation"), make("small", {}, note), tag ? make("i", { className: urgent ? "urgent" : "done" }, tag) : null));
      return {
        open: podium.waiting().map((item) => row(item, when(item), "Matters", true)),
        past: podium.list.filter((item) => item.status !== "open").reverse().map((item) => row(item, ledger.nameOf(item.done ?? item.due), item.status === "missed" ? "Not given" : String(item.result.score), item.status === "missed")),
      };
    }

    // ---- the slides

    /** What the player has shown the game as it stands now: from Google every time, so that late changes count. */
    async function fetchSlides(item) {
      const key = keyOf(item);
      if (item.deck?.id) held.set(key, await readSlides(await google.pages(item.deck)));
      return held.get(key) ?? [];
    }

    function slides(item) {
      const box = make("section", { className: "deck" });
      const key = keyOf(item);
      const status = make("p", { className: "alert", role: "status", hidden: true });
      const say = (text, waiting = false) => {
        status.hidden = !text;
        status.className = waiting ? "alert thinking" : "alert";
        status.textContent = text ?? "";
      };
      /** Do something slow, with the buttons off and a word about what it is. */
      async function busy(text, work) {
        for (const b of box.querySelectorAll("button")) b.disabled = true;
        say(text, true);
        try {
          await work();
          say(null);
          fill();
        } catch (error) {
          fill();
          say(error.message);
        }
      }
      const chooser = make("input", { type: "file", hidden: true, onchange: () => {
        const file = chooser.files[0];
        chooser.value = "";
        if (file) busy(`Reading ${file.name}`, () => take(file));
      } });
      async function take(file) {
        const pdf = /\.pdf$/i.test(file.name) || file.type === "application/pdf";
        if (!pdf && !/\.pptx$/i.test(file.name)) throw new Error("PowerPoint (.pptx) or PDF, please. From Keynote or anything else, save it as a PDF first.");
        if (!pdf && !online) throw new Error("Without Google the game can only read a PDF. In PowerPoint, use Save as, and choose PDF.");
        if (file.size > 15e6) throw new Error("That file is over 15 MB. Make the pictures smaller, or save it as a PDF.");
        const bytes = new Uint8Array(await file.arrayBuffer());
        const pages = pdf ? await readSlides(bytes) : null;
        const title = file.name.replace(/\.(pdf|pptx)$/i, "");
        if (online) {
          try {
            item.deck = await google.deck(title, bytes, pdf);
          } catch (error) {
            if (!pdf) throw error;
            item.deck = { id: null, title, kind: "pdf", url: null };
          }
        } else item.deck = { id: null, title, kind: "pdf", url: null };
        if (pages) held.set(key, pages);
        else held.delete(key);
        keep();
        if (!pages) await fetchSlides(item).catch(() => {});
      }
      function fill() {
        const pages = held.get(key);
        const { deck } = item;
        chooser.accept = online ? ".pptx,.pdf" : ".pdf";
        const own = make("button", { type: "button", onclick: () => chooser.click() }, deck ? "Use another file" : online ? "Use my own PowerPoint or PDF" : "Choose a PDF of my slides");
        const fresh = online && !deck ? make("button", { type: "button", onclick: () => busy("Making an empty deck in your Google Drive", async () => { item.deck = await google.slides(`${run().podium.titleOf(item)} (BizSim)`); keep(); }) }, "Start a deck in Google Slides") : null;
        const look = deck?.id ? make("button", { type: "button", onclick: () => busy("Fetching your slides", () => fetchSlides(item)) }, pages ? "Fetch them again" : "Look at them") : null;
        const lost = deck && !deck.id && !pages;
        box.replaceChildren(...[
          make("h3", {}, "Your slides"),
          deck ? make("p", {}, make("b", {}, deck.title), ". ", deck.url ? make("a", { className: "out", href: deck.url, target: "_blank", rel: "noopener" }, deck.kind === "slides" ? "Open in Google Slides" : "Open in Google Drive") : null, lost ? "The game only had it on loan, and has to be given it again: choose the file once more." : deck.kind === "slides" ? " Change it there as much as you like. The game fetches it again just before you present." : null)
            : make("p", {}, online ? "Make them in Google Slides, or bring a PowerPoint. They'll be on the wall behind you, and they'll be marked." : "Make them in PowerPoint or anything else, and save them as a PDF. They'll be on the wall behind you, and they'll be marked."),
          make("div", { className: "row" }, fresh, look, own), chooser, status,
          pages ? make("ol", { className: "slides" }, pages.map((p, n) => make("li", {}, picture(p.canvas, n + 1)))) : null,
        ].filter(Boolean));
      }
      if (online === null) google.ready().then((yes) => { online = yes; if (box.isConnected) fill(); });
      fill();
      return box;
    }
    function picture(canvas, n) {
      const copy = Object.assign(document.createElement("canvas"), { width: 480, height: Math.round((480 * canvas.height) / canvas.width) });
      copy.getContext("2d").drawImage(canvas, 0, 0, copy.width, copy.height);
      copy.setAttribute("role", "img");
      copy.setAttribute("aria-label", `Slide ${n}`);
      return copy;
    }

    // ---- before

    function preparing(item) {
      const { podium, boss } = run();
      const capstone = item.kind === "capstone";
      const [low, high] = podium.minutesOf(item);
      const card = make("textarea", { rows: 3, maxLength: CARD, value: item.card ?? "", placeholder: "The three things that you mustn't forget", "aria-label": "Your card for the lectern", oninput: () => { item.card = card.value; keep(true); } });
      const status = make("p", { className: "alert", role: "status", hidden: true });
      const say = (text, waiting) => {
        status.hidden = !text;
        status.className = waiting ? "alert thinking" : "alert";
        status.textContent = text;
      };
      let without = false;
      const go = (rehearse) => async () => {
        const mine = run();
        for (const b of row.querySelectorAll("button")) b.disabled = true;
        let pages = [];
        try {
          if (item.deck && !without) {
            say("Fetching your slides", true);
            pages = await fetchSlides(item);
            if (!pages.length) throw new Error("The game no longer has your PDF. Choose the file again, above.");
          }
        } catch (error) {
          pages = held.get(keyOf(item)) ?? [];
          if (!pages.length) {
            without = true;
            say(`${error.message} Or press again, and go without slides.`);
            for (const b of row.querySelectorAll("button")) b.disabled = false;
            return;
          }
        }
        if (mine === run() && row.isConnected) onPodium(item, { rehearse, pages });
      };
      const row = make("div", { className: "row" }, make("button", { type: "button", onclick: go(false) }, capstone ? "Go in and present" : "Go in and tell them"), capstone ? make("button", { type: "button", className: "plain", onclick: go(true) }, "Rehearse in an empty room") : null);
      const worth = podium.weights(item);
      put(
        make("section", { className: "brief" }, faceBadge(run(), portrait, boss.id), ...paragraphs(podium.briefOf(item)), item.change ? make("p", {}, make("b", {}, "Since then: "), item.change.text) : null),
        make("h3", {}, capstone ? "Three ideas to use, and to explain if you're asked" : "An idea that may come up"),
        make("ul", {}, item.terms.map((t) => make("li", {}, make("b", {}, t)))),
        make("p", { className: "note" }, "What they mean is in the glossary. Look now, since you can't look up there."),
        item.facts ? make("details", { open: true }, make("summary", {}, "What you know"), make("p", {}, item.facts)) : null,
        capstone ? slides(item) : null,
        make("h3", {}, "A card for the lectern"), make("p", { className: "note" }, "Only a few words fit on it. The rest has to be in your head."), card,
        make("h3", {}, "How it will be judged"),
        make("p", {}, `${podiumParts.clock(low * 60)} to ${podiumParts.clock(high * 60)}, and then ${podium.asked(item) === 2 ? "two" : "three"} questions. ${Object.entries(worth).map(([name, points], n) => `${n ? NAMES[name].toLowerCase() : NAMES[name]} ${points}`).join(", ")}, out of 100. Words that a microphone misheard don't count against you.`),
        item.rehearsal ? make("section", { className: "heard" }, make("h3", {}, "From your last rehearsal"), make("ul", {}, [...item.rehearsal.notes, ...item.rehearsal.how].map((x) => make("li", {}, x)))) : null,
        status, row,
      );
    }

    // ---- afterwards

    function report(item) {
      const { podium, boss, person } = run();
      const r = item.result;
      const before = podium.list.filter((x) => x.result && x.id < item.id).at(-1)?.result;
      const was = (name) => before?.parts.find((p) => p.name === name)?.score;
      const change = (p) => (was(p.name) === undefined ? "" : `, ${p.score >= was(p.name) ? "+" : "\u2212"}${Math.abs(p.score - was(p.name))} on last time`);
      put(
        make("div", { className: `mark ${r.score >= 65 ? "good" : r.score >= 42 ? "fair" : "poor"}` }, make("strong", {}, String(r.score)), make("span", {}, item.kind === "briefing" ? "Your briefing" : "Your presentation")),
        make("section", { className: "brief" }, faceBadge(run(), portrait, boss.id), make("p", {}, r.remark)),
        make("div", { className: "bars" }, r.parts.map((p) => make("div", {}, make("span", {}, NAMES[p.name]), make("i", {}, make("b", { style: `width:${p.score}%` })), make("strong", {}, String(p.score)), make("small", {}, `worth ${p.worth}${change(p)}`)))),
        r.by === "skim" ? make("p", { className: "note" }, r.failed === "absent" ? "Marked by rule, since Claude isn't here to listen. It can only tell which points came up." : "Claude didn't answer, so this was marked by rule. It can only tell which points came up.") : null,
        make("h3", {}, "The argument"), make("ul", { className: "ticks" }, r.found.map((f) => make("li", { className: f.ok ? "ok" : "" }, f.label))),
        r.strong ? make("p", {}, make("b", {}, "Best moment: "), r.strong) : null, r.better ? make("p", {}, make("b", {}, "To improve: "), r.better) : null,
        make("h3", {}, "The ideas"), r.recall.map((t) => make("div", { className: `part ${["wrong", "nearly", "right"][t.grasp]}` }, make("b", {}, t.term), make("p", {}, t.note), t.grasp < 2 && GLOSSARY[t.term] ? make("p", { className: "note" }, GLOSSARY[t.term]) : null)),
        r.recall.some((t) => t.grasp < 2) ? make("p", { className: "note" }, "Whatever was shaky is likely to be asked for again next time.") : null,
        make("h3", {}, "How you said it"), make("ul", {}, r.how.notes.map((x) => make("li", {}, x))),
        r.shorter ? make("blockquote", {}, make("p", {}, `You said: \u201c${r.shorter.said}\u201d`), make("p", {}, make("b", {}, "In fewer words: "), `\u201c${r.shorter.instead}\u201d`)) : null,
        r.pages.length ? [make("h3", {}, "The slides"), make("ul", {}, r.pages.map((p) => make("li", {}, make("b", {}, `Slide ${p.n}. `), p.note)))] : null,
        item.deck?.url ? make("p", {}, make("a", { className: "out", href: item.deck.url, target: "_blank", rel: "noopener" }, "Open the slides again")) : null,
        make("details", {}, make("summary", {}, "What was asked, and what you said"), item.qa.map((q) => make("blockquote", {}, make("p", {}, make("b", {}, `${person(q.who).name}: `), q.text), make("p", {}, q.answer || "You said nothing.")))),
        make("h3", {}, `How ${boss.first} would have done it`), make("p", {}, r.ceo),
        make("p", { className: "note" }, "The Oracle (O) can go through what was said, line by line."),
      );
    }

    function page(item) {
      const { podium, ledger } = run();
      put(make("button", { type: "button", className: "link", onclick: () => show("work") }, "← All work"), make("h2", {}, podium.titleOf(item)), make("p", { className: "note" }, `${item.kind === "briefing" ? "A briefing" : "A presentation to the heads of department"} · ${item.status === "open" ? when(item) : ledger.nameOf(item.done ?? item.due)}`));
      if (item.status === "open") preparing(item);
      else if (item.status === "missed") put(make("p", {}, "You never gave it. They sat there for ten minutes, talked about parking, and went back to work."));
      else report(item);
    }

    return { list, page };
  }

  globalThis.createPodiumPage = createPodiumPage;
}
