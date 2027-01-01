// The player's notebook and the strip at the top of the screen: what day it is, what's on
// the list, who said what, and, when something urgent comes up, the clock on it and the
// place to report back. J opens it anywhere in the office.
{
  const time = (seconds) => `${Math.floor(Math.max(0, seconds) / 60)}:${String(Math.floor(Math.max(0, seconds) % 60)).padStart(2, "0")}`;
  const WHERE = { executive: "the CEO's office", lobby: "the lobby", cfo: "Finance", coo: "Operations", sales: "Sales & Marketing", hr: "People & Legal", break: "the break room", conference: "the conference room", storage: "the storage closet", servers: "the server room", yard: "the front yard" };

  /** `whereIs(p)` is the room somebody is in now, or null. `toDesk` walks the player back. */
  function createNotebook({ strip, book, run: current, portrait, whereIs, toDesk, openWork, onHard, onChair, onPodium, onWord, onCounsel, onCrisis, onOne, onReport, onClose }) {
    let run = null;
    let deciding = false;
    let page = "today";
    let shown = "";

    const isOpen = () => !book.hidden;
    function close() {
      if (book.hidden) return;
      book.hidden = true;
      onClose();
    }

    /** Each frame: cheap, so it only touches the page when the words change. */
    function update() {
      run = current();
      strip.hidden = !run || !run.state.month;
      if (strip.hidden) return;
      const todo = run.open().length;
      const urgent = run.state.surprise;
      const crisis = Boolean(run.crises.view());
      const sit = run.hard.waiting().length + run.sidelined.waiting().length + run.trouble.called().length + run.chairing.waiting().length + run.podium.waiting().length + (run.finance?.waiting().length ?? 0);
      const text = `${run.ledger.nameOf(run.state.month)}|${todo}|${sit}|${run.unread()}|${crisis}|${urgent ? (urgent.over ? "Late" : time(urgent.left)) : ""}`;
      if (text === shown) return;
      shown = text;
      strip.classList.toggle("urgent", Boolean(urgent) || crisis);
      strip.replaceChildren(make("b", {}, run.ledger.nameOf(run.state.month)), make("span", {}, `${todo + sit} to do`), run.unread() ? make("span", {}, `${run.unread()} new`) : "", urgent ? make("strong", {}, urgent.over ? "Too late!" : time(urgent.left)) : crisis ? make("strong", {}, "Crisis") : "", make("kbd", {}, "J"));
      const clock = book.querySelector(".countdown");
      if (clock && urgent) clock.textContent = urgent.over ? "Out of time. Report anyway: late is better than never." : `${time(urgent.left)} left`;
    }

    function open() {
      run = current();
      if (!run) return;
      deciding = false;
      page = "today";
      book.hidden = false;
      fill();
      book.focus();
    }

    const who = (p, note) => {
      const at = whereIs(p);
      return make("li", {}, faceBadge(run, portrait, p.id, `${p.job.title}. ${note ? `${note} ` : ""}${at ? `Now in ${WHERE[at]}.` : "Not in the office."}`));
    };

    /** Turn to a page, and start at the top of it. */
    function turn(to) {
      page = to;
      fill();
      book.scrollTop = 0;
      book.focus();
    }

    /** Questions to ask of a figure, and the ones that the player has seen off. */
    function figuresPage() {
      const won = run.numbers.trophies();
      return [
        make("header", {}, make("h2", {}, "When somebody quotes a figure"), make("button", { type: "button", className: "close", onclick: close, "aria-label": "Close the notebook" }, "×")),
        make("button", { type: "button", className: "link", onclick: () => turn("today") }, "← Today"),
        make("p", {}, "People don't lie with figures half as often as they fool themselves. One of these usually finds it. Ask it kindly, because sometimes they're right."),
        make("ul", { className: "ideas" }, FIGURE_QUESTIONS.map(([ask, why]) => make("li", {}, make("b", {}, ask), make("p", {}, why)))),
        ...(won.length ? [make("h3", {}, "Figures that didn't survive you"), make("ul", { className: "ideas" }, won.slice().reverse().map((x) => make("li", {}, make("b", {}, x.name), make("p", {}, `\u201c${x.text}\u201d`), make("small", {}, x.ceo))))] : []),
        make("p", { className: "note" }, "It works on your own figures too. Better that you ask first."),
      ];
    }

    function fill() {
      if (page === "skills") return book.replaceChildren(...skillsPage(run, { onBack: () => turn("today"), onClose: close }));
      if (page === "figures") return book.replaceChildren(...figuresPage());
      const s = run.surprise();
      const nodes = [make("header", {}, make("h2", {}, "Notebook"), make("button", { type: "button", className: "close", onclick: close, "aria-label": "Close the notebook" }, "×"))];
      const crisis = run.crises.view();
      if (crisis) nodes.push(make("section", { className: "urgent" }, make("h3", {}, crisis.title), make("p", {}, `${run.boss.first} needs you on this now. What we know is in the file, with the names of those who could tell you more.`), make("button", { type: "button", onclick: () => { close(); onCrisis(); } }, "Open the file")));
      if (s) nodes.push(...urgent(s));
      for (const item of run.trouble.called()) nodes.push(make("section", { className: "sitting" }, make("h3", {}, run.trouble.titleOf(item)), make("p", {}, "The lawyer wants to hear your side, this month. Bring what you've got in writing."), make("button", { type: "button", onclick: () => { close(); onCounsel(item); } }, "Go and see them")));
      for (const item of run.hard.waiting()) nodes.push(make("section", { className: "sitting" }, make("h3", {}, run.hard.titleOf(item)), make("p", {}, item.role === "lead" ? "You're to do this one yourself, this month." : `Sit in with ${item.by === run.boss.id ? run.boss.first : run.person(item.by).first}, this month.`), make("button", { type: "button", onclick: () => { close(); onHard(item); } }, "I'm ready")));
      for (const item of run.chairing.waiting()) nodes.push(make("section", { className: "sitting" }, make("h3", {}, run.chairing.titleOf(item)), make("p", {}, "It's your meeting to run, this month."), make("button", { type: "button", onclick: () => { close(); onChair(item); } }, item.now ? "Go back in" : "Plan it and hold it")));
      for (const item of run.podium.waiting()) nodes.push(make("section", { className: "sitting" }, make("h3", {}, run.podium.titleOf(item)), make("p", {}, item.kind === "briefing" ? "The heads are waiting to be told what happened, this month." : `A presentation to the heads, ${item.due <= run.state.month ? "this month" : `by the end of ${run.ledger.nameOf(item.due)}`}.`), make("button", { type: "button", onclick: () => { close(); onPodium(item); } }, item.kind === "briefing" ? "Get ready" : "Work on it")));
      for (const item of run.finance?.waiting() ?? []) nodes.push(make("section", { className: "sitting" }, make("h3", {}, run.finance.titleOf(item)), make("p", {}, `${run.boss.first} has half an hour for you, this month.`), make("button", { type: "button", onclick: () => { close(); onOne(item); } }, "Go and sit down")));
      const open = run.open();
      nodes.push(make("h3", {}, "To do"));
      for (const item of run.sidelined.waiting()) nodes.push(make("ul", { className: "list" }, make("li", {}, make("button", { type: "button", onclick: () => { close(); openWork(`ease:${item.n}`); } }, make("b", {}, `A favour for ${item.cast.a.name}`), make("small", {}, item.due <= run.state.month ? "This month" : run.ledger.nameOf(item.due)), make("span", {}, `Might know what's behind it: ${run.sidelined.view(item).who.filter((p) => p.here && !p.told).map((p) => p.name).join(", ") || "nobody else"}`)))));
      if (!open.length) nodes.push(make("p", {}, "Nothing. Call it a month from the calendar on your computer, or have a wander."));
      nodes.push(make("ul", { className: "list" }, open.map((w) => {
        const go = () => { close(); openWork(w.key); };
        const when = make("small", {}, w.due <= run.state.month ? "This month" : run.ledger.nameOf(w.due));
        if (run.intent.isVague(w.key)) return make("li", {}, make("button", { type: "button", onclick: go }, make("b", {}, w.title), when, make("span", {}, `Not clear yet. Ask ${run.boss.first} what it's for.`)));
        const owed = run.waiting.view(w.key);
        const views = Object.keys(run.task(w.key).views ?? {}).filter((dept) => run.headOf(dept) !== run.boss).map((dept) => run.headOf(dept).name);
        const knows = w.kind === "parley" && !w.talks.sit ? run.task(w.key).asks.map((title) => run.holder(title)?.name).filter((name) => name && name !== w.talks.who.name) : [];
        return make("li", {}, make("button", { type: "button", onclick: go }, make("b", {}, w.title), when, owed && make("span", {}, `Waiting for a figure from ${owed.p.name}`), views.length ? make("span", {}, `Has a view: ${views.join(", ")}`) : knows.length ? make("span", {}, `Might know something: ${knows.join(", ")}`) : null, run.task(w.key).clues ? make("span", {}, `${run.task(w.key).dispute ? "Knows how it's counted" : "Worth asking"}: ${run.task(w.key).clues.map(([title]) => run.knower(title)).filter(Boolean).map((p) => p.name).join(", ")}`) : null));
      })));
      const owed = run.trail.promises.filter((x) => x.status === "open" && !x.key);
      if (owed.length) nodes.push(make("h3", {}, "You said you would"), ...owed.map((x) => quote({ say: x.text, name: `To ${x.name}`, title: "" })));
      const notes = [...open.map((w) => [w.title, w.notes]), ...run.sidelined.waiting().map((c) => [`A favour for ${c.cast.a.name}`, c.notes])].flatMap(([about, list]) => list.map((note) => ({ ...note, title: `${note.title}, on "${about}"` })));
      if (notes.length) nodes.push(make("h3", {}, "What you've been told"), ...notes.map(quote));
      const tips = Object.entries(run.state.tips).filter(([key]) => key !== "seen" && Number(key.split("-")[1]) >= run.quarter() - 1);
      if (tips.length) nodes.push(make("h3", {}, "In confidence"), ...tips.map(([key, text]) => quote({ say: text, name: run.person(Number(key.split("-")[0])).name, title: "" })));
      const caught = (run.state.overheard ?? []).filter((x) => x.m > run.state.month - 4);
      if (caught.length) nodes.push(make("h3", {}, "What you've overheard"), ...caught.slice().reverse().map((x) => quote({ say: x.text, name: x.who.join(" and "), title: "" })), make("p", { className: "note" }, "Some of it may even be true."));
      const rules = run.lessons.latest();
      if (rules.length) nodes.push(make("h3", {}, "Your own rules"), make("ol", {}, rules.map((r) => make("li", {}, r.text))));
      const word = run.blindspot.mayAsk() && run.state.month > 2;
      nodes.push(make("div", { className: "row" }, make("button", { type: "button", onclick: () => turn("skills") }, "How you're getting on"), make("button", { type: "button", onclick: () => turn("figures") }, "When somebody quotes a figure"), make("button", { type: "button", onclick: () => { close(); toDesk(); } }, "Back to your desk"), word ? make("button", { type: "button", onclick: () => { close(); onWord(); } }, `Ask ${run.boss.first} for a private word`) : null));
      nodes.push(make("p", { className: "note" }, "Near a colleague, press C to talk. If there's something they'd know about, you'll see it to click on."));
      book.replaceChildren(...nodes);
    }

    const quote = ({ say, name, title }) => make("blockquote", {}, make("p", {}, say), make("footer", {}, [name, title].filter(Boolean).join(", ")));

    function urgent(s) {
      const known = [...new Set(s.who.map((title) => run.holder(title)).filter(Boolean))];
      const box = make("section", { className: "urgent" }, make("h3", {}, `Quickly: ${s.title}`), make("p", { className: "countdown" }, s.over ? "Out of time. Report anyway: late is better than never." : `${time(s.left)} left`), ...paragraphs(s.brief));
      box.append(make("h4", {}, "Who might know"), make("ul", { className: "people" }, known.map((p) => who(p, s.heard.some((h) => h.who === p.id) ? "You've asked." : ""))));
      if (s.heard.length) box.append(make("h4", {}, "What they said"), ...s.heard.map(quote));
      if (!deciding) box.append(make("button", { type: "button", onclick: () => { deciding = true; fill(); book.querySelector(".own textarea")?.focus(); } }, `Report to ${run.boss.first}`));
      else box.append(make("h4", {}, s.ask ?? "What do you tell them?"), reporting(s));
      return [box];
    }

    /** What was found out, in the player's own words. The clock runs while it's written, but not while it's read. */
    function reporting(s) {
      const mine = run;
      const now = run.state.surprise;
      return wordsBox({
        about: now, aloud: true, label: `What you tell ${run.boss.first}`, placeholder: "What's going on, and what should we do?", button: "Report it", busy: `${run.boss.first} is listening`,
        send: async (text) => {
          const { left, over } = now;
          const own = await mine.own.take(text, { what: `${s.title}. ${s.brief} ${s.ask ?? ""}\nWhat people who know could tell: ${s.clues.map(([, clue]) => (typeof clue === "string" ? clue : "")).join(" ")}`, ways: s.pick.map(([words, points, then], id) => ({ id, text: words, then, points })), back: `what ${mine.boss.first} says to that: one or two short sentences on what's right in it or mistaken` });
          Object.assign(now, { left, over });
          return own;
        },
        then: (own) => (mine.state.surprise === now ? report(own.id, own) : fill()),
      });
    }

    function report(n, own) {
      const title = run.surprise().title;
      const result = run.report(n, own);
      deciding = false;
      onReport(result);
      book.replaceChildren(...[make("header", {}, make("h2", {}, title), make("button", { type: "button", className: "close", onclick: close, "aria-label": "Close the notebook" }, "×")), ...outcomeOf(run, portrait, result), result.briefing ? make("p", { className: "alert" }, "It isn't over: the heads want to be told what happened. There's a briefing in your post, for this month.") : null, make("button", { type: "button", onclick: close }, "Back to work")].filter(Boolean));
      book.scrollTop = 0;
      book.focus();
    }

    book.addEventListener("keydown", (e) => {
      e.stopPropagation();
      if (e.key === "Escape" || e.code === "KeyJ") close();
    });
    strip.addEventListener("click", () => (isOpen() ? close() : open()));
    return { open, close, isOpen, update, toggle: () => (isOpen() ? close() : open()) };
  }

  Object.assign(globalThis, { createNotebook, PLACES_HERE: WHERE });
}
