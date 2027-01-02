// The computer on the player's desk: a desktop with an icon for each app, a window for the one
// that's open, and a bar along the bottom. Everything to read or hand in is here. It covers the
// office while it is open, though the clock on a surprise keeps running. The pictures are in icons.js,
// and when each app turns up is in apps.js.
{
  const UNITS = { "%": "%", $K: "thousand dollars", $M: "million dollars", $: "dollars", months: "months", weeks: "weeks", days: "days", people: "people", x: "times" };

  /** A name and a face, small. */
  function badge(run, portrait, id, extra = "") {
    const p = run.person(id);
    return make("div", { className: "badge" }, portrait(p), make("div", {}, make("b", {}, p.name), make("span", {}, extra || p.job.title)));
  }

  /** What anybody could look up: what they're paid, near enough, and how long they've been here. */
  function publicFacts(run, p) {
    const d = createDice(createRandom(seedFrom(run.seed, `pay-${p.name}`)));
    const pay = salaryFor(p.job.title, d.between(0, 1));
    const joined = run.state.left.filter((x) => x.id === p.id && !x.up).at(-1)?.n; // whoever moved up was here before
    const before = joined ? 0 : Math.round(d.between(p.job.rank * 0.4, p.job.rank * 2 + (p.age === "old" ? 4 : 1)) * 10) / 10;
    const years = joined ? (run.state.month - joined) / 12 : before + (run.state.month - 1) / 12;
    return { ...pay, years: years < 1 ? "Under a year" : `${Math.floor(years)} ${Math.floor(years) < 2 ? "year" : "years"}` };
  }

  /**
   * `run()` is the game in play. `onMonth` ends the month; `keep` saves. `helper` is Quill.
   * Open with open(), at an app if one is named.
   */
  function createDesk({ root, run: current, portrait, helper, onHard, onChair, onPodium, onOne, onCounsel, onMonth, onClose, keep, effect, google, onTalks, onOracle, onCrisis }) {
    let app = "home";
    let viewing = null; // the piece of work or the message open
    let run = null;
    let unfolded = null; // the finished work whose small print is open
    // The screen: icons on a desktop, one window over them at a time, and a bar along the bottom
    // with whatever has been opened. `spots` is where each of those was left.
    let spots = new Map();
    let spotted = 0; // the month they belong to
    const pane = make("div", { className: "pane", tabIndex: -1 });
    const home = make("div", { className: "desktop" });
    const bar = make("div", { className: "titlebar" });
    const panel = make("section", { className: "window" }, bar, pane);
    const side = make("nav", { "aria-label": "Open apps" });
    const clock = make("div", { className: "clock" });
    const start = make("button", { type: "button", className: "home", onclick: () => show("home") }, "Desktop");
    const screen = make("div", { className: "screen" }, home, panel, make("footer", { className: "taskbar" }, start, side, clock, make("button", { type: "button", className: "close", onclick: () => close() }, "Get up")));
    root.append(screen);

    const files = createFiles({ run: () => run, show: (name, item) => !root.hidden && show(name, item), keep, google });
    const sheets = createSheets({ run: () => run, keep, google, effect, ask: (about) => { shownQuill = about; show("quill"); } });
    let shownQuill = null; // a piece of finance work that Quill has been asked to look at
    const bargain = createBargain({ run: () => run, portrait, put: (...nodes) => put(...nodes), show, keep, badge, onTalks, onOracle });
    const quietly = createQuietly({ run: () => run, portrait, put: (...nodes) => put(...nodes), show: (name, item) => !root.hidden && show(name, item), keep, effect });
    const helped = createAnalystPage({ run: () => run, portrait, show: (name, item) => show(name, item), keep, effect });
    const standing = createPodiumPage({ run: () => run, portrait, google, put: (...nodes) => put(...nodes), show: (name, item) => !root.hidden && show(name, item), keep, onPodium: (item, how) => onPodium(item, how) });
    const paper = createTrailPage({ run: () => run, google, keep, show: (name) => show(name) });
    const inbox = createInboxPage({ run: () => run, portrait, put: (...nodes) => put(...nodes), show: (name, item) => !root.hidden && show(name, item), badge, keep, effect, actions });
    const friction = createFrictionPage({ root, run: () => run ?? current(), portrait, badge, show: (name, item) => !root.hidden && show(name, item), keep, effect });
    const wondering = createWondering({ run: () => run, put: (...nodes) => put(...nodes), keep, effect });
    const money = createWalletPage({ run: () => run, put: (...nodes) => put(...nodes), show: (name, item) => !root.hidden && show(name, item), keep, effect, facts: (p) => publicFacts(run, p) });
    // In the order they stand on the desktop, down each column.
    const APPS = [
      ["post", "Inbox", () => post()], ["work", "Work", () => work()], ["month", "Calendar", () => calendar()], ["files", "Files", () => files.page(viewing, put, heading)], ["books", "The books", () => books()], ["slides", "Slides", () => slides()], ["sales", "Customers", () => customers()], ["people", "People", () => staff()], ["analyst", "Your analyst", () => helped.page(put, heading)], ["quill", "Quill", () => quill()], ["money", "My money", () => money.page(viewing)],
      ["record", "My record", () => record()], ["scrapbook", "Scrapbook", () => scrapbook()], ["news", "World news", () => news()], ["terms", "Glossary", () => terms()], ["trail", "In writing", () => paper.page(put, heading)],
    ];
    const here = () => APPS.filter(([id]) => (id !== "analyst" || run.analyst.me()) && (id !== "money" || run.wallet) && (run.apps?.has(id) ?? true));
    const icon = (id) => appIcon(id, { month: Number(run.ledger.keyOf(run.state.month).slice(5, 7)) });
    /** What's waiting in an app: a number, or a dot for something new. */
    function waiting(id) {
      if (id === "post") return run.unread();
      if (id === "work") return run.open().length + run.sidelined.waiting().length + run.podium.waiting().length + (run.finance?.waiting().length ?? 0);
      if (id === "slides") return run.podium.waiting().length;
      if (id === "analyst") return run.analyst.jobs().filter((job) => job.status === "back").length;
      return id === "money" && run.wallet.news() ? "$" : 0;
    }
    const badgeOf = (id) => { const count = waiting(id); return count ? make("i", { "aria-label": count === "$" ? "You've been paid" : `${count} waiting` }, String(count)) : run.apps?.fresh(id) ? make("i", { className: "new" }, "New") : null; };

    function show(name = app, item = null) {
      const from = app;
      if (from !== name && from !== "home" && spots.has(from)) spots.set(from, { item: viewing, top: pane.scrollTop });
      app = name;
      viewing = item;
      if (APPS.some(([id]) => id === app)) run.apps?.opened(app);
      if (["files", "books", "sales", "people", "news"].includes(name)) run.journal.looked(item ? `${name}/${item}` : name);
      clock.replaceChildren(make("span", {}, run.ledger.nameOf(run.state.month)), make("small", {}, `Year ${Math.ceil(run.quarter() / 4)}, quarter ${((run.quarter() - 1) % 4) + 1}`));
      const found = here().find(([id]) => id === app);
      if (!found) app = "home";
      panel.hidden = app === "home";
      home.inert = !panel.hidden;
      start.classList.toggle("on", panel.hidden);
      pane.className = `pane ${app}`;
      pane.replaceChildren();
      if (found) {
        if (!spots.has(app)) spots.set(app, { item: null, top: 0 });
        bar.replaceChildren(icon(app), make("b", {}, found[1]), make("button", { type: "button", onclick: () => show("home"), "aria-label": "Down to the bar", title: "Down to the bar" }, "\u2013"), make("button", { type: "button", className: "shut", onclick: () => { spots.delete(app); show("home"); }, "aria-label": `Close ${found[1]}`, title: "Close" }, "\u00d7"));
        found[2]();
        if (from === "home") panel.animate?.([{ opacity: 0, transform: "scale(0.96)" }, { opacity: 1, transform: "none" }], { duration: calm() ? 0 : 110 });
      }
      side.replaceChildren(...here().filter(([id]) => spots.has(id)).map(([id, label]) => make("button", { type: "button", className: id === app ? "on" : "", "aria-current": id === app ? "page" : null, "aria-label": label, title: label, onclick: () => (id === app ? show(id) : again(id)) }, icon(id), make("span", {}, label), badgeOf(id))));
      side.classList.toggle("many", side.children.length > 5); // then only the one in front has room for its name
      desktop();
      pane.scrollTop = 0;
      if (!found && from !== "home") (home.querySelector(`[data-app="${from}"]`) ?? home.querySelector("button"))?.focus();
    }
    /** An app as it was left. */
    function again(id) {
      const { item, top } = spots.get(id);
      show(id, item);
      pane.scrollTop = top;
    }
    const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

    let view = ""; // what the wallpaper shows
    function desktop() {
      const outside = run.almanac.outside();
      const now = `${outside.season}/${outside.weather}`;
      if (view !== now) {
        view = now;
        home.querySelector(".wallpaper")?.remove();
        home.prepend(wallpaper(outside));
      }
      const due = run.unfinished();
      const unread = run.unread();
      const line = (text, id, item) => make("li", {}, make("button", { type: "button", onclick: () => show(id, item) }, text));
      const note = make("section", { className: "sticky" }, make("h3", {}, run.ledger.nameOf(run.state.month)),
        make("ul", {}, unread ? line(`${unread} unread in your inbox`, "post") : null, due.slice(0, 5).map((w) => line(w.title, "work", run.state.work[w.key]?.status === "open" ? w.key : null)), due.length > 5 ? line(`And ${due.length - 5} more`, "work") : null, !due.length ? line("Nothing else is due this month. Call it a month?", "month") : null));
      const icons = make("div", { className: "icons" }, here().map(([id, label]) => { const button = make("button", { type: "button", onclick: () => show(id) }, make("span", {}, icon(id), badgeOf(id)), label); button.dataset.app = id; return button; }));
      home.querySelector(".shelf")?.remove();
      home.append(make("div", { className: "shelf" }, icons, note));
    }
    /** One step back: from a window to the desktop, and from there out of the chair. */
    function stepBack() {
      if (app === "home") close();
      else show("home");
    }
    const put = (...nodes) => pane.append(...nodes.flat().filter(Boolean));
    /** A page with nothing on it yet. It should look meant, and not broken. */
    const nothing = (id, text) => make("div", { className: "nothing" }, icon(id), make("p", {}, text));
    const heading = (text, note) => [make("h2", {}, text), note && make("p", { className: "note" }, note)];

    // ---- post

    const post = () => inbox.page(viewing);
    /** What a message about something else offers to do about it. */
    function actions(open) {
      const whole = open.task && run.task(open.task);
      const vague = open.task && run.intent.isVague(open.task);
      if (whole?.table && !vague) put(dataTable(whole.table));
      if (open.task) put(make("button", { type: "button", onclick: () => show("work", open.task) }, vague ? `Ask ${run.boss.first} about it` : run.state.work[open.task].status === "open" ? "Work on this" : "See how it went"));
      if (open.hard !== null && open.hard !== undefined) put(run.hard.list[open.hard].status === "waiting" ? sitting(run.hard.list[open.hard]) : make("p", { className: "note" }, "That's over now."));
      if (open.kind === "sign") quietly.sign(open);
      if (open.kind === "ease") put(make("button", { type: "button", onclick: () => show("work", `ease:${open.ease}`) }, run.sidelined.state.cases[open.ease].status === "open" ? "Decide what to do" : "Go through it again"));
      if (open.kind === "crisis" && run.crises.view()) put(make("button", { type: "button", onclick: () => { close(true); onCrisis(); } }, "Open the file"));
      if (open.trouble !== null && open.trouble !== undefined) put(run.trouble.list[open.trouble].status === "called" ? summoned(run.trouble.list[open.trouble]) : make("p", { className: "note" }, "That's over now."));
      if (open.paper) put(make("button", { type: "button", onclick: () => show("files", open.paper) }, "Read it"));
      if (open.chair !== null && open.chair !== undefined) put(chair(run.chairing.list[open.chair]));
      if (open.podium !== null && open.podium !== undefined) put(make("button", { type: "button", onclick: () => show("work", `podium:${open.podium}`) }, run.podium.list[open.podium].status === "open" ? "Work on it" : "See how it went"));
      if (open.kind === "surprise" && run.state.surprise) put(make("p", { className: "note" }, "The answer isn't in this computer. Get up and ask, then report back from the notebook (J)."));
      if (open.kind === "after") put(make("button", { type: "button", onclick: () => show("work", run.aftermath.view(open.after).key) }, "Why it went that way"));
    }

    // ---- work

    /** A meeting to run, or what somebody says about it afterwards. */
    function chair(item) {
      if (item.status === "waiting" || item.now) return make("div", { className: "row" }, make("button", { type: "button", onclick: () => { close(true); onChair(item); } }, item.now ? "Go back in" : "Plan it and hold it"));
      const box = make("div", { className: "choices" });
      const { blame } = item;
      if (blame?.open) {
        const [mine, at] = [run, viewing];
        box.append(wordsBox({
          about: item, label: "Your answer", placeholder: `Write back to ${run.boss.first}. If you wrote anything down at the time, say so`, busy: `${run.boss.first} is reading it`, then: () => show("post", at),
          send: async (text) => {
            effect("sent");
            const own = await mine.own.take(text, { what: `The player ran a meeting, "${mine.chairing.titleOf(item)}". Something agreed there wasn't done, and ${blame.name} says to ${mine.boss.first}: "${blame.words}" ${blame.written ? "The player had sent round a note with that person's name in it." : "The player never sent round a note, so there's nothing in writing."} ${mine.boss.first} asks the player about it.`, ways: mine.chairing.answers(item).map(([id, words]) => ({ id, text: words })), back: `what ${mine.boss.first} writes back: one to three short sentences` });
            mine.chairing.answer(item, own.id, own);
            keep();
          },
        }));
      }
      else if (blame?.reply) box.append(blame.mine ? make("blockquote", {}, make("p", {}, blame.mine), make("footer", {}, "You")) : make("p", { className: "note" }, { note: `You sent the ${run.ceo.job} your note.`, own: "You took it on yourself.", deny: "You said that they'd been told." }[blame.how]), badge(run, portrait, run.boss.id), make("p", {}, blame.reply));
      else if (item.status === "missed") box.append(make("p", { className: "note" }, "You never held it."));
      return box;
    }

    /** The way into a hard conversation, wherever it's offered. */
    const sitting = (item) => make("div", { className: "row" }, make("button", { type: "button", onclick: () => { close(true); onHard(item); } }, item.role === "lead" ? "I'm ready. Ask them in" : "Go in and sit down"));

    /** The way to the lawyer's office. */
    const summoned = (item) => make("div", { className: "row" }, make("button", { type: "button", onclick: () => { close(true); onCounsel(item); } }, "Go and see the lawyer"), make("button", { type: "button", onclick: () => show("trail") }, "Look at what I've got in writing"));

    function due(item) {
      if (item.due <= run.state.month) return "Due this month";
      return `Due ${run.ledger.nameOf(item.due)}`;
    }

    function work() {
      if (String(viewing).startsWith("ease:")) return quietly.page(Number(viewing.slice(5)));
      if (String(viewing).startsWith("crisis:")) return crisis(run.crises.state.past[viewing.slice(7)]);
      if (String(viewing).startsWith("podium:")) return standing.page(run.podium.list[viewing.slice(7)]);
      if (viewing) return assignment(viewing);
      const open = run.open();
      const talks = standing.list();
      const ones = run.finance?.waiting() ?? [];
      put(...heading("Work", open.length || talks.open.length ? "Do them in any order. Ask around first, if you like: heads of department usually have a view." : "Nothing waiting. You could talk to people, read the news, or call it a month from the calendar."));
      for (const item of run.trouble.called()) put(make("section", { className: "brief" }, make("h3", {}, run.trouble.titleOf(item)), make("p", {}, "The lawyer wants to hear your side, this month."), summoned(item)));
      for (const item of run.chairing.waiting()) put(make("section", { className: "brief" }, make("h3", {}, run.chairing.titleOf(item)), make("p", {}, "A meeting for you to run, this month."), chair(item)));
      for (const item of run.hard.waiting()) put(make("section", { className: "brief" }, make("h3", {}, run.hard.titleOf(item)), make("p", {}, item.role === "lead" ? "Yours to do, face to face, this month." : "They want you in the room, this month."), sitting(item)));
      for (const item of ones) put(make("section", { className: "brief" }, make("h3", {}, run.finance.titleOf(item)), make("p", {}, `${run.boss.first} has kept half an hour for you. Nothing in it is marked. Bring questions.`), make("div", { className: "row" }, make("button", { type: "button", onclick: () => { close(true); onOne(item); } }, "Go and sit down"))));
      if (run.state.surprise) put(make("p", { className: "alert" }, "The CEO is waiting for an answer to something urgent. Open the notebook (J)."));
      if (run.crises.view()) put(make("section", { className: "brief" }, make("h3", {}, run.crises.view().title), make("p", {}, "It's going on now, and it won't wait."), make("button", { type: "button", onclick: () => { close(true); onCrisis(); } }, "Open the file")));
      put(make("ul", { className: "list" }, quietly.list(true), talks.open, open.map((item) => make("li", {}, make("button", { type: "button", onclick: () => show("work", item.key) },
        make("b", {}, item.title), make("span", {}, AREAS[item.area]), make("small", {}, due(item)), item.first ? make("i", {}, "Second go") : run.intent.isVague(item.key) ? make("i", {}, "Not clear yet") : run.waiting.isWaiting(item.key) ? make("i", {}, "Waiting") : item.critical > 2 ? make("i", { className: "urgent" }, "Matters") : item.draft ? make("i", {}, "Begun") : null)))));
      const past = run.finished().slice().reverse();
      const days = run.crises.state.past.map((r, k) => make("li", {}, make("button", { type: "button", onclick: () => show("work", `crisis:${k}`) }, make("b", {}, r.title), make("span", {}, "A crisis"), make("small", {}, run.ledger.nameOf(r.m)), make("i", { className: "done" }, String(r.score)))));
      const favours = quietly.list(false);
      if (days.length || favours.length) put(make("h3", {}, "Crises and quiet favours"), make("ul", { className: "list past" }, days.reverse(), favours));
      if (talks.past.length) put(make("h3", {}, "Presentations"), make("ul", { className: "list past" }, talks.past));
      if (past.length) put(make("h3", {}, "Finished"), make("ul", { className: "list past" }, past.map((item) => make("li", {}, make("button", { type: "button", disabled: item.status === "skipped" && item.kind !== "parley", onclick: () => show("work", item.key) },
        make("b", {}, item.title), make("span", {}, AREAS[item.area]), make("small", {}, run.ledger.nameOf(item.done ?? item.due)), make("i", { className: item.status === "skipped" ? "urgent" : "done" }, item.status === "skipped" ? (item.excused ? "Let off" : "Not done") : String(item.result.score)))))));
    }

    /** A bad day, gone through again. */
    function crisis(result) {
      put(make("button", { type: "button", className: "link", onclick: () => show("work") }, "← All work"), make("h2", {}, result.title), make("p", { className: "note" }, `${run.ledger.nameOf(result.m)}. The Oracle (O) can go through it with you.`), ...crisisReport(run, portrait, result));
    }

    /** One assignment: the brief, whatever it asks for, and a place to say why. */
    function assignment(key) {
      const item = run.state.work[key];
      if (item.kind === "surprise") return surprised(item);
      if (item.kind === "parley") return bargain.page(item);
      const t = run.task(key);
      if (item.status !== "open") return marked(item, t);
      if (run.intent.isVague(key)) return put(make("button", { type: "button", className: "link", onclick: () => show("work") }, "← All work"), make("h2", {}, t.title), make("p", { className: "note" }, `${AREAS[item.area]} · ${due(item)}`), friction.vague(item));
      const waits = run.waiting.isWaiting(key);
      const draft = (item.draft ??= { calc: [], pick: null, rank: t.pile?.slice() ?? null, split: [], spot: [], text: "" });
      const save = () => keep(true);
      put(
        make("button", { type: "button", className: "link", onclick: () => show("work") }, "← All work"),
        make("h2", {}, t.title), make("p", { className: "note" }, `${AREAS[item.area]} · ${due(item)}${item.critical > 2 ? ` · The ${run.ceo.job} says that this one matters` : ""}`),
        primed(key),
        make("section", { className: "brief" }, badge(run, portrait, run.boss.id), ...paragraphs(run.waiting.brief(key))), friction.waiting(item), t.table && dataTable(t.table),
        wanted(t), item.first && secondGo(item), hinted(key), ...(t.book ? sheets.panel(key, { ...t, redo: Boolean(item.first) }, draft, save) : files.panel(key, t, draft, save)), !waits && helped.panel(key),
      );
      if (run.analyst.jobFor(key) && ["working", "back"].includes(run.analyst.jobFor(key).status)) return;
      let without = false; // hand it in though the file can't be read
      const form = make("form", { onsubmit: (e) => { e.preventDefault(); hand(); } });
      if (t.calc) form.append(make("fieldset", {}, make("legend", {}, "Work it out"), t.calc.map(([label, , unit], n) => make("label", { className: "sum" }, make("span", {}, label), make("input", {
        type: "text", inputMode: "decimal", autocomplete: "off", value: draft.calc[n] ?? "", oninput: (e) => { draft.calc[n] = e.target.value; save(); },
      }), make("small", {}, UNITS[unit] ?? (unit || "number"))))));
      if (t.pick) form.append(make("fieldset", {}, make("legend", {}, "What would you do?"), t.choices.map((n) => make("label", { className: "choice" }, make("input", {
        type: "radio", name: "pick", value: n, checked: draft.pick === n, onchange: () => { draft.pick = n; save(); },
      }), make("span", {}, t.pick[n][0])))));
      if (t.rank) form.append(ranking(t, draft, save));
      if (t.split) form.append(sharing(t, draft, save));
      if (t.spot) form.append(make("fieldset", {}, make("legend", {}, t.spot.ask), t.spot.rows.map(([text], n) => make("label", { className: "choice" }, make("input", {
        type: "checkbox", checked: Boolean(draft.spot[n]), onchange: (e) => { draft.spot[n] = e.target.checked; save(); },
      }), make("span", {}, text)))));
      if (t.board) form.append(preparing(t, draft, save));
      const count = make("small", {}, "");
      const words = make("textarea", { id: "why", rows: 7, maxLength: 3500, value: draft.text, placeholder: "Plain sentences. Say what you'd do, why, and what would change your mind.", oninput: (e) => { draft.text = e.target.value; tally(); save(); } });
      const tally = () => (count.textContent = `${draft.text.trim().split(/\s+/).filter(Boolean).length} words. Two or three good sentences are often enough.`);
      tally();
      if (!t.board) form.append(make("fieldset", {}, make("legend", {}, make("label", { htmlFor: "why" }, t.write || t.ask || "What would you do, and why?")), words, count));
      if (t.hunch?.kind === "sure") form.append(make("fieldset", {}, make("legend", {}, "And how sure are you?"), make("div", { className: "sureness" }, SURENESS.map(([level, label]) => make("label", {}, make("input", { type: "radio", name: "sure", value: level, checked: draft.sure === level, onchange: () => { draft.sure = level; save(); } }), make("b", {}, `${level}%`), make("small", {}, label))))));
      if (t.hunch?.kind === "assume") form.append(make("fieldset", {}, make("legend", {}, make("label", { htmlFor: "assume" }, "What are you assuming that would change your answer if it were wrong?")), make("textarea", { id: "assume", rows: 2, maxLength: 400, value: draft.assume ?? "", oninput: (e) => { draft.assume = e.target.value; save(); } })));
      const status = make("p", { className: "alert", hidden: true, role: "status" });
      const send = make("button", { type: "submit" }, "Hand it in");
      form.append(status, make("div", { className: "row" }, send));
      put(form);
      if (item.notes.length) put(make("section", { className: "heard" }, make("h3", {}, "What people told you"), item.notes.map((note) => make("blockquote", {}, make("p", {}, note.say), make("footer", {}, `${note.name}, ${note.title}`)))));
      put(asking(item));

      async function hand() {
        form.previousSibling?.finish?.();
        const empty = !draft.text.trim() && draft.pick === null && !draft.calc.some(Boolean) && !draft.spot.some(Boolean) && !draft.split.some(Boolean) && !draft.paper && !Object.keys(draft.sheet?.edits ?? {}).length && !draft.pasted?.trim() && !Object.values(draft.board ?? {}).some((x) => x.trim());
        if (empty) {
          status.hidden = false;
          status.textContent = "There's nothing on the page yet.";
          return;
        }
        const lock = (on) => { for (const field of form.elements) field.disabled = on; };
        lock(true);
        status.hidden = false;
        status.className = "alert thinking";
        const mine = run;
        let paper = null;
        if (!without) {
          try {
            if (draft.paper || draft.sheet?.google) status.textContent = "Fetching your file from Google";
            paper = await (t.book ? sheets : files).gather(t, draft);
          } catch (error) {
            lock(false);
            status.className = "alert";
            status.textContent = `${error.message} Or press again to hand it in without the file.`;
            without = true;
            return;
          }
          if (mine !== run) return;
        }
        status.textContent = `${run.boss.first} is reading it`;
        effect("sent");
        if (t.board) draft.text = t.board.filter((q) => draft.board?.[q.id]?.trim()).map((q) => `Asked: ${q.text}\nThe CEO should say: ${draft.board[q.id].trim()}`).join("\n\n");
        await run.submit(key, { ...draft, paper });
        delete item.draft;
        keep();
        if (mine === run && !root.hidden && app === "work" && viewing === key) show("work", key);
        else if (!root.hidden) show();
      }
    }

    /** What was said about the first go, kept in view during the second. */
    function secondGo({ first }) {
      const w = first.result.written;
      const weak = first.result.parts.filter((p) => p.score < 0.95);
      return make("section", { className: "brief again" }, make("h3", {}, `Your second go. The first got ${first.result.score}`), w.remark && make("p", {}, w.remark), w.better && make("p", {}, make("b", {}, "To improve: "), w.better),
        weak.length ? make("ul", {}, weak.map((p) => make("li", {}, make("b", {}, p.kind === "pick" ? "Your choice" : p.label ?? "The answer"), `: ${p.kind === "pick" ? p.why : p.note}`))) : null, fixes(w.fixes), make("p", { className: "note" }, "What you gain now counts for a little over half. If you leave it, the first mark stands."));
    }
    const fixes = (list) => list?.length ? make("ul", { className: "fixes" }, list.map((f) => make("li", {}, f.where && make("b", {}, `${f.where}: `), f.what, f.why && make("span", {}, ` ${f.why}`)))) : null;

    /** The board's questions: six to look at, three to answer. */
    function preparing(t, draft, save) {
      draft.board ??= {};
      const boxes = t.board.map((q) => make("textarea", { rows: 3, maxLength: 600, value: draft.board[q.id] ?? "", placeholder: "What the CEO should say", "aria-label": q.text, oninput: (e) => { draft.board[q.id] = e.target.value; limit(); save(); } }));
      const left = make("p", { className: "note" });
      const limit = () => {
        const written = boxes.filter((box) => box.value.trim()).length;
        for (const box of boxes) box.disabled = written >= 3 && !box.value.trim();
        left.textContent = written >= 3 ? "That's three. Empty one if you'd rather answer another." : `${3 - written} still to choose.`;
      };
      limit();
      return make("fieldset", { className: "board" }, make("legend", {}, "Which three will they ask, and what should I say?"), left, t.board.map((q, n) => make("div", {}, make("p", {}, `\u201c${q.text}\u201d`), boxes[n])));
    }

    /** An order to put things in, by buttons, so that it works with a keyboard and a thumb. */
    function ranking(t, draft, save) {
      const box = make("fieldset", { className: "rank" });
      const fill = (focus = null) => {
        box.replaceChildren(make("legend", {}, t.rank.ask), make("ol", {}, draft.rank.map((text, n) => {
          const move = (by) => () => {
            const to = n + by;
            [draft.rank[n], draft.rank[to]] = [draft.rank[to], draft.rank[n]];
            save();
            fill([to, by]);
          };
          return make("li", {}, make("span", {}, text), make("button", { type: "button", disabled: n === 0, onclick: move(-1), "aria-label": `Move up: ${text}` }, "▲"), make("button", { type: "button", disabled: n === draft.rank.length - 1, onclick: move(1), "aria-label": `Move down: ${text}` }, "▼"));
        })));
        if (focus) {
          const buttons = box.querySelectorAll("li")[focus[0]].querySelectorAll("button");
          const wanted = buttons[focus[1] < 0 ? 0 : 1];
          (wanted.disabled ? buttons[focus[1] < 0 ? 1 : 0] : wanted).focus();
        }
      };
      fill();
      return box;
    }

    function sharing(t, draft, save) {
      const total = make("p", { className: "note" });
      const add = () => (total.textContent = `Shared out: ${t.split.buckets.reduce((sum, _, n) => sum + (Number(draft.split[n]) || 0), 0)} of 100.`);
      add();
      return make("fieldset", {}, make("legend", {}, t.split.ask), t.split.buckets.map(([name], n) => make("label", { className: "sum" }, make("span", {}, name), make("input", {
        type: "number", min: 0, max: 100, value: draft.split[n] ?? "", oninput: (e) => { draft.split[n] = e.target.value; add(); save(); },
      }), make("small", {}, "points"))), total);
    }

    /** Writing back to the CEO: how much it matters, more time, being let off, or a question. */
    function asking(item) {
      const box = make("section", { className: "ask" });
      const say = make("div", { className: "answers", "aria-live": "polite" });
      const reply = (ask, text) => say.append(make("blockquote", {}, ask && make("p", { className: "you" }, ask), make("p", {}, text), make("footer", {}, run.boss.name)));
      for (const q of item.questions) reply(q.ask, q.say);
      const button = (what, label, ask) => make("button", {
        type: "button", disabled: Boolean(item.asked?.[what]), onclick(e) {
          e.target.disabled = true;
          const answer = run.negotiate(item.key, what);
          if (!answer) return;
          effect("sent");
          reply(ask, answer.say);
          keep();
          if (what === "off" && answer.granted) setTimeout(() => app === "work" && viewing === item.key && show("work"), 2200);
        },
      }, label);
      const line = make("input", { type: "text", maxLength: 400, placeholder: "Ask a question, or argue your case", "aria-label": `Write back to the ${run.ceo.job}` });
      const form = make("form", {
        className: "row", async onsubmit(e) {
          e.preventDefault();
          const text = line.value.trim();
          if (!text || line.disabled) return;
          effect("sent");
          line.value = "";
          line.disabled = true;
          const wait = make("p", { className: "thinking" }, `${run.boss.first} is writing`);
          say.append(wait);
          const answer = await run.askAbout(item.key, text);
          wait.remove();
          reply(text, answer.say);
          line.disabled = item.questions.length >= 3;
          keep();
        },
      }, line, make("button", { type: "submit" }, "Send"));
      line.disabled = item.questions.length >= 3;
      box.append(make("h3", {}, `Write back to ${run.boss.first}`), make("div", { className: "row" }, button("why", "How much does this matter?", "How much does this one matter to you?"), button("more", "May I have more time?", "May I have until the end of next month?"), button("off", "Could you let me off this one?", "I don't think that I can do this one justice. Could you let me off it?")), form, say);
      return box;
    }

    /** What the boss wants back, in plain words, whatever the note says. */
    const wanted = (t) => make("section", { className: "wanted" }, make("h3", {}, "What to hand in"), make("ol", {}, whatToHandIn(t).map(([verb, rest]) => make("li", {}, verb && make("b", {}, `${verb}: `), rest))));

    /** A short lesson on the subject, before anything else. It stays open until they've done well at it once. */
    function primed(key) {
      const primer = run.primer(key);
      if (!primer) return null;
      const part = (name, ...body) => [make("dt", {}, name), make("dd", {}, ...body)];
      return make("details", { className: "help primer", open: !primer.mastered }, make("summary", {}, `Primer: ${primer.title}`, primer.mastered && make("small", {}, " You've done well at this before")), make("dl", {},
        part("What it is", primer.what), part("Why it matters", primer.why), primer.how.length && part("How it's done", make("ol", {}, primer.how.map((step) => make("li", {}, step)))), primer.here && part(`At ${run.state.firm}`, primer.here),
        part("Who does it, and where it's learned", `${primer.who} ${primer.learn}`)));
    }

    /** A hint for those who are new to a subject: see mentoring.js. */
    function hinted(key) {
      const hint = run.hint(key);
      const by = hint && (hint.by === "ceo" ? run.boss : run.headOf(hint.by));
      return [
        hint && make("section", { className: "help hint" }, badge(run, portrait, by.id, "A thought before you start"), make("p", {}, hint.text)),
      ];
    }

    const quarterName = (n) => `year ${Math.ceil(n / 4)}, quarter ${((n - 1) % 4) + 1}`;

    /** An old lesson that came back in other clothes. Said only once it's over. */
    function echoed(echo) {
      const idea = echo && CONCEPTS[echo.id];
      if (!idea) return null;
      return make("section", { className: "echo" }, make("h3", {}, "You've met this one before"),
        make("p", {}, `It looked different in ${quarterName(echo.before.n)}. It was called "${echo.before.title}", and it got ${echo.before.score}. Underneath, it was the same lesson: `, make("b", {}, idea.name), "."),
        make("p", {}, idea.idea), make("p", { className: "note" }, echo.ok ? "This time you had it." : "It got past you again. It'll be back."));
    }

    /** An excellent answer beside the player's own, written when they ask to see it. */
    function mastered(key) {
      const item = run.state.work[key];
      if (run.sealed(key)) return null;
      const box = make("section", { className: "master" });
      const fill = (made) => box.replaceChildren(...[
        make("h3", {}, run.finance ? "What a very good associate would have sent" : "How an excellent apprentice would have done it"),
        make("div", { className: "beside" }, make("div", {}, make("h4", {}, "Yours"), ...paragraphs(item.answer?.text || "You didn't write anything.")), make("div", { className: "theirs" }, make("h4", {}, "Theirs"), ...paragraphs(made.text))),
        ...(made.gaps.length ? [make("h4", {}, "Where they part"), make("div", { className: "gaps" }, made.gaps.map((g) => make("div", {}, make("p", {}, make("b", {}, "You: "), g.theirs), make("p", {}, make("b", {}, "They: "), g.this), g.why && make("p", { className: "note" }, g.why))))] : []),
        made.habit && make("p", {}, make("b", {}, "Take from it: "), made.habit),
      ].filter(Boolean));
      if (item.result.master) fill(item.result.master);
      else {
        const note = make("p", { className: "note", role: "status" }, "The same task with the same figures, laid beside yours.");
        const button = make("button", { type: "button", async onclick() {
          button.disabled = true;
          note.className = "thinking";
          note.textContent = "Somebody excellent is writing";
          const mine = run;
          const made = await run.master(key);
          if (mine !== run) return;
          if (!made.failed) {
            keep();
            return fill(made);
          }
          note.className = "note";
          note.textContent = ["absent", "not_granted"].includes(made.failed) ? "This needs Claude, which the game can't reach here. What the boss thinks is folded up below." : "That didn't work this time. Try again in a minute.";
          button.disabled = false;
        } }, "Show me how an excellent apprentice would have done it");
        box.append(button, note);
      }
      return box;
    }

    const words = (score) => (score >= 85 ? "Excellent" : score >= 65 ? "Good" : score >= 42 ? "Fair" : "Poor");
    const termList = (list) => list?.length ? make("section", { className: "terms-new" }, make("h3", {}, "Words worth keeping"), make("dl", {}, list.flatMap((term) => [make("dt", {}, term), make("dd", {}, GLOSSARY[term] ?? "")]))) : null;

    /** Work that has come back, with everything there is to learn from it. */
    function marked(item, t) {
      const { result, answer } = item;
      if (!result) return put(make("p", {}, "This one was never handed in."));
      const w = result.written;
      const sealed = run.sealed(item.key); // they may still try again, so nothing here says what's right
      put(
        make("button", { type: "button", className: "link", onclick: () => show("work") }, "← All work"), make("h2", {}, t.title),
        make("div", { className: `mark ${words(result.score).toLowerCase()}` }, make("strong", {}, String(result.score)), make("span", {}, item.before === undefined ? words(result.score) : `${words(result.score)}. The first go got ${item.before}`)),
        twoThings(takeaway(result, { sealed })),
        make("section", { className: "brief" }, badge(run, portrait, run.boss.id), make("p", {}, result.reaction), w.remark && make("p", {}, briefly(w.remark, 260))),
        w.plain - w.score >= 3 && make("p", { className: "note" }, `More is expected of you now. In your first year this reasoning would have earned ${w.plain}. Today it earns ${w.score}.`),
        !sealed && echoed(result.echo),
      );
      // The rest is there for whoever wants it, and folded up until they do.
      const rest = [];
      const more = (...nodes) => rest.push(...nodes.flat().filter(Boolean));
      const folded = () => put(make("details", { className: "rest", open: unfolded === item.key, ontoggle: (e) => (unfolded = e.target.open ? item.key : unfolded === item.key ? null : unfolded) }, make("summary", {}, sealed ? "Go through it line by line" : "Go through it line by line, with what I think"), ...rest));
      const list = make("div", { className: "parts" });
      for (const part of result.parts) {
        const state = part.score > 0.95 ? "right" : part.score > 0.45 ? "nearly" : "wrong";
        const row = make("div", { className: `part ${state}` });
        if (part.kind === "calc") row.append(make("b", {}, part.label), make("p", {}, state === "right" ? `${part.given}. ${part.note}` : sealed ? `You said ${part.given}. ${part.note}` : `You said ${part.given}. It's ${part.right}. ${part.note}`));
        else if (part.kind === "pick") row.append(make("b", {}, part.given), make("p", {}, part.why), state !== "right" && !sealed && make("p", {}, `I'd have picked: ${part.right}. ${part.rightWhy}`) || "");
        else if (part.kind === "check") row.append(make("b", {}, part.label), make("p", {}, part.note), part.where && state !== "right" ? make("p", { className: "note" }, `Where: ${part.where}.`) : "");
        else if (part.kind === "rank") row.append(make("b", {}, part.note), sealed ? "" : make("ol", {}, part.right.map((text) => make("li", {}, text))));
        else if (part.kind === "split") if (sealed) row.append(make("b", {}, part.note)); else row.append(make("b", {}, part.note), dataTable([["", "You", "I'd say"], ...part.rows.map((r) => [r.name, r.given, `${r.low} to ${r.high}`])]), ...part.rows.map((r) => make("p", {}, `${r.name}: ${r.why}`)));
        else if (part.kind === "spot") row.append(make("b", {}, part.note), ...(sealed ? [] : part.rows).map((r) => make("p", { className: r.wrong === r.marked ? "ok" : "off" }, `${r.wrong ? "✗" : "✓"} ${r.text} ${r.why}`)));
        list.append(row);
      }
      if (result.parts.length) more(list);
      if (w.fixes?.length) more(make("section", {}, make("h3", {}, "Look again at"), fixes(w.fixes)));
      if (result.hunch) more(make("section", { className: "hunch" }, make("h3", {}, result.hunch.kind === "sure" ? (result.hunch.level ? `You said you were ${result.hunch.level}% sure` : "How sure you were") : "What you were assuming"), result.hunch.text && make("blockquote", {}, make("p", {}, result.hunch.text)), make("p", {}, result.hunch.say), make("p", { className: "note" }, result.hunch.points ? `That ${result.hunch.points > 0 ? "added" : "cost you"} ${Math.abs(result.hunch.points)} ${Math.abs(result.hunch.points) === 1 ? "point" : "points"}.` : "It made no difference to the mark.")));
      more(helped.after(item.key));
      if (t.book && answer?.paper?.edits) more(sheets.beside(item.key, t, answer, sealed));
      else if (answer?.paper) more(make("p", {}, "You sent: ", answer.paper.url ? files.link(answer.paper, answer.paper.title) : answer.paper.title));
      if (answer?.text) more(make("section", {}, make("h3", {}, "What you wrote"), make("blockquote", {}, ...paragraphs(answer.text))));
      if (briefly(w.remark, 260) !== w.remark) more(make("section", {}, make("h3", {}, "All that I had to say"), make("p", {}, w.remark)));
      if (sealed) {
        const may = run.mayRedo(item.key);
        put(make("section", { className: "view again" }, make("h3", {}, may ? "Do you want another go?" : "What I think"), make("p", {}, "You have until the end of the month. What you gain counts for a little over half, and you learn all of it. Or I can show you how I'd have done it, and the mark stays."), make("div", { className: "row" },
          may && make("button", { type: "button", onclick: () => { run.redo(item.key); keep(); show("work", item.key); } }, "Take another go at it"), make("button", { type: "button", onclick: () => { run.reveal(item.key); keep(); unfolded = item.key; show("work", item.key); } }, "Show me how you'd do it"))));
        more(termList(result.terms), w.by === "skim" && answer?.text ? make("p", { className: "note" }, "The writing was only checked for a few points, because the game couldn't reach Claude.") : null);
        return folded();
      }
      put(mastered(item.key));
      wondering.became(item);
      more(make("section", { className: "view" }, make("h3", {}, "What I think"), ...paragraphs(t.ceo)));
      more(make("section", {}, make("h3", {}, "Good answers tend to mention"), make("ul", { className: "ticks" }, w.found.map((f) => make("li", { className: f.ok ? "ok" : "" }, f.label)))));
      if (t.clues) more(make("section", { className: "heard" }, make("h3", {}, t.dispute ? "Who knew how the figures were made" : "What people had to say"), t.clues.map(([who, text]) => make("blockquote", {}, make("p", {}, text), make("footer", {}, typeof who === "number" ? run.person(who).name : who)))));
      if (t.views) more(make("section", { className: "heard" }, make("h3", {}, "Where the others stood"), Object.entries(t.views).map(([dept, view]) => make("blockquote", {}, make("p", {}, view), make("footer", {}, `${run.headOf(dept).name}, ${run.headOf(dept).job.title}`)))));
      more(termList(result.terms));
      for (const { name, text } of result.unsaid ?? []) more(make("p", { className: "note" }, `${name} told you less than they knew. What they left out: \u201c${text}\u201d`));
      if (result.legwork) more(make("p", { className: "note" }, `Asking around added ${result.legwork} ${result.legwork === 1 ? "point" : "points"}.`));
      if (w.by === "skim" && answer?.text) more(make("p", { className: "note" }, result.failed === "absent" || result.failed === "not_granted" ? "The writing was only checked for the points above, because the game can't reach Claude. It couldn't judge whether the argument holds." : "The writing was only checked for the points above, because Claude didn't answer this time."));
      folded();
      const next = run.open()[0];
      put(make("div", { className: "row" }, next ? make("button", { type: "button", onclick: () => show("work", next.key) }, `Next: ${next.title}`) : make("button", { type: "button", onclick: () => show("month") }, "To the calendar")));
    }

    function surprised(item) {
      const s = SURPRISES.find((x) => x.id === item.id);
      put(make("button", { type: "button", className: "link", onclick: () => show("work") }, "← All work"), make("h2", {}, item.title), ...paragraphs(s.brief), ...outcomeOf(run, portrait, item.result));
    }

    /** What has to be said standing up, and what has been. */
    function slides() {
      const talks = standing.list();
      put(...heading("Slides", talks.open.length ? "Make them in Google Slides or PowerPoint, then come back here to practice and present." : null));
      if (!talks.open.length) put(nothing("slides", "No presentation is waiting. They come about once a year, and you'll be told in good time."));
      if (talks.open.length) put(make("ul", { className: "list" }, talks.open));
      if (talks.past.length) put(make("h3", {}, "Given"), make("ul", { className: "list past" }, talks.past));
    }

    // ---- the calendar

    function calendar() {
      const m = run.state.month;
      const n = run.quarter();
      put(...heading("Calendar", `${run.career.title()}. ${run.pace.months - m} ${run.pace.months - m === 1 ? "month" : "months"} to go.`));
      put(make("div", { className: "months" }, [0, 1, 2].map((k) => {
        const month = (n - 1) * 3 + 1 + k;
        const items = run.all().filter((w) => (w.due === month || w.given === month) && w.status !== "later" && w.kind !== "surprise");
        return make("section", { className: month === m ? "now" : month < m ? "gone" : "" }, make("h3", {}, run.ledger.nameOf(month)), items.map((w) => make("p", { className: w.status }, w.title)), k === 2 && make("p", { className: "event" }, n % 4 === 0 ? "Annual meeting, with the board" : run.finance ? "Finance's staff meeting" : "Quarterly meeting"));
      })));
      const left = run.unfinished();
      const box = make("section", { className: "ending" });
      const last = run.ledger.placeOf(m) === 3;
      const go = (sure) => () => {
        if (left.length && !sure) {
          box.replaceChildren(make("p", { className: "alert" }, `${left.length === 1 ? "One thing isn't" : `${left.length} things aren't`} done: ${left.map((w) => w.title).join("; ")}. ${run.boss.first} will notice.`), make("div", { className: "row" }, make("button", { type: "button", onclick: go(true) }, "End the month anyway"), make("button", { type: "button", onclick: () => show("work") }, "Back to work")));
          return;
        }
        close(true);
        onMonth();
      };
      const later = run.open().length - left.length;
      box.append(make("p", {}, left.length ? `${left.length} still due this month.` : later ? `Nothing more is due this month. ${later} can wait until later.` : "Everything's handed in."), make("button", { type: "button", onclick: go(false) }, last ? "Go to the meeting" : "Call it a month"));
      put(box);
      put(make("h3", {}, run.pace.id === "quick" ? "Every month of the year" : `Every month for ${run.pace.span}`), make("div", { className: "years" }, Array.from({ length: run.pace.months / 12 }, (_, y) => make("div", {}, make("small", {}, `Year ${y + 1}`), Array.from({ length: 12 }, (_, k) => make("i", { className: y * 12 + k + 1 < m ? "gone" : y * 12 + k + 1 === m ? "now" : "", title: run.ledger.nameOf(y * 12 + k + 1) }))))));
    }

    // ---- the books

    let span = "all"; // how far back the tables go
    /** Everything there is, or the latest stretch. Trends need the first, a quick look the second. */
    const reach = (few) => make("div", { className: "toggle", role: "group", "aria-label": "How far back" }, [["all", "As far back as we have"], ["few", few]].map(([id, label]) => make("button", { type: "button", className: span === id ? "on" : "", "aria-pressed": String(span === id), onclick: () => { span = id; show(); } }, label)));

    function books() {
      const papers = run.papers();
      const all = papers.quarters.map(papers.quarter);
      put(...heading("The books", "In thousands of dollars. A quarter shows up here once it's closed. Y0 is the year before you came, and a dash means that nobody could find the figure."));
      if (!run.books.closed) put(make("p", { className: "note" }, "No quarter has closed since you came. The filing cabinets in Finance hold this month's statements."));
      const list = span === "all" ? all : all.slice(-5);
      const cell = (value) => (value === null || value === undefined || Number.isNaN(value) ? "\u2013" : value < 0 ? `(${Math.abs(value).toLocaleString("en-US")})` : value.toLocaleString("en-US"));
      const heads = list.map((x) => x.label);
      const rows = (pairs) => pairs.map(([name, get]) => [name, ...list.map((x) => (typeof get(x) === "string" ? get(x) : cell(get(x))))]);
      const pick = (name, format, get, kind) => dataChart(all.filter((x) => Number.isFinite(get(x)) && (x.n > 0 || get(x) !== 0)).map((x) => [x.label.replace(" ", ""), get(x)]), { title: name, format, kind });
      const yoy = (x) => (x.n > 0 ? x.revenue / papers.quarter(x.n - 4).revenue - 1 : null);
      const known = (x) => x.assets !== null && x.assets !== undefined;
      const wide = (table) => dataTable(table, { className: "wide" });
      put(
        make("div", { className: "charts" }, pick("Revenue each quarter", moneyShort, (x) => x.revenue, "bar"), pick("Net result", moneyShort, (x) => x.net, "bar"), pick("Cash and securities", moneyShort, (x) => (known(x) ? x.cash : null), "line"), all.length > 5 && pick("Growth on a year ago", (v) => percent(v), yoy, "line"), pick("Sales and marketing, share of revenue", (v) => percent(v), (x) => x.selling / x.revenue, "line")),
        reach("Last five quarters"),
        make("h3", {}, "Income statement"), wide([["$K", ...heads], ...rows([["Revenue", (x) => x.revenue], ["Cost of service", (x) => -x.service], ["Gross profit", (x) => x.gross], ["Gross margin", (x) => percent(x.margin, 1)], ["Sales and marketing", (x) => -x.selling], ["Research and development", (x) => -x.research], ["General and administrative", (x) => -x.admin], ["One-off costs", (x) => -(x.other ?? 0) || 0], ["Operating result", (x) => x.operating], ["Net result", (x) => x.net], ["Budgeted revenue", (x) => x.budget], ["Against budget", (x) => `${x.revenue >= x.budget ? "+" : "\u2212"}${percent(Math.abs(x.revenue / x.budget - 1), 1)}`], ["Growth on a year ago", (x) => (yoy(x) === null ? null : percent(yoy(x), 1))]])]),
        make("h3", {}, "Cash flow"), wide([["$K", ...heads], ...rows([["From operations", (x) => x.operations], ["From investing", (x) => x.investing], ["From financing", (x) => x.financing], ["Pay in shares, no cash", (x) => x.shareBased]])]),
        make("h3", {}, "Balance sheet"), wide([["$K", ...heads], ...rows([["Cash and securities", (x) => (known(x) ? x.cash : null)], ["Receivables", (x) => x.receivables], ["Equipment", (x) => x.equipment], ["Total assets", (x) => x.assets], ["Payables", (x) => x.payables], ["Deferred revenue", (x) => x.deferred], ["Debt", (x) => (known(x) ? x.debt ?? 0 : null)], ["Total liabilities", (x) => x.liabilities], ["Shareholders' equity", (x) => (known(x) ? x.assets - x.liabilities : null)]])]),
        make("p", { className: "note" }, "Finance's workbook goes down to single accounts. "), make("button", { type: "button", onclick: () => show("files", "finance") }, "Open the finance pack"),
      );
    }

    // ---- customers

    function customers() {
      const m = run.state.month;
      const every = Array.from({ length: m }, (_, k) => run.ledger.month(k + 1));
      const now = every.at(-1);
      const papers = run.papers();
      const short = (k) => papers.monthName(k).replace(/ 20/, " \u2019");
      put(...heading("Customers", `${now.customers.total} of them, paying $${now.customers.pays.toLocaleString("en-US")} a month on average.`));
      put(make("div", { className: "tiles" }, [["Monthly recurring revenue", dollars(now.mrr)], ["A year's worth of that", dollars(now.mrr * 12)], ["Kept and grown over a year", percent(now.retention)], ["Pipeline against need", `${now.pipeline.cover} times`], ["Uptime", `${now.uptime}%`], ["Support tickets", String(now.tickets)]].map(([name, value]) => make("div", {}, make("small", {}, name), make("b", {}, value)))));
      const line = (title, format, get, kind) => every.length > 1 && dataChart(every.map((x) => [short(x.m), get(x)]), { title, format, kind });
      put(make("div", { className: "charts" }, dataChart(Array.from({ length: m + 12 }, (_, k) => [short(k - 11), run.ledger.revenueIn(k - 11)]), { title: "Recurring revenue each month", format: moneyShort }), line("Revenue lost each month, as a share", (v) => percent(v, 1), (x) => x.lost / x.was), line("New customers each month", (v) => String(Math.round(v)), (x) => x.customers.won, "bar"), line("Pipeline against need", (v) => `${v.toFixed(1)}x`, (x) => x.pipeline.cover), line("Support tickets", (v) => String(Math.round(v)), (x) => x.tickets, "bar")));
      const list = (span === "all" ? every : every.slice(-6)).slice().reverse();
      put(reach("Last six months"), make("h3", {}, "What moved it"), dataTable([["$K", "Before", "New customers", "Bought more", "Lost", "After"], ...list.map((x) => [short(x.m), x.was.toLocaleString("en-US"), `+${x.won}`, `+${x.expanded}`, `\u2212${x.lost}`, x.mrr.toLocaleString("en-US")])]));
      put(make("h3", {}, "The funnel"), dataTable([["", "Leads", "Meetings", "Proposals", "Signed", "Left us"], ...list.map((x) => [short(x.m), x.pipeline.leads, x.pipeline.meetings, x.pipeline.proposals, x.pipeline.signed, x.customers.lost])]));
      put(make("p", { className: "note" }, "Sales keeps a workbook with the larger customers in it, one by one. "), make("button", { type: "button", onclick: () => show("files", "customers") }, "Open the customer workbook"));
    }

    // ---- news

    const LANDS = { demand: "What customers want", revenue: "What we bill", capital: "Raising money", law: "The law", people: "Our people", operations: "Keeping it running", cash: "Our cash", costs: "What we spend", selling: "Selling", product: "The product" };
    function news() {
      const m = run.state.month;
      const rates = ratesAt(run.ledger.keyOf(m));
      put(...heading("World news", "What has happened, and where it reaches a company like ours. All of the world news is real."));
      if (rates) put(make("div", { className: "tiles" }, [["Central bank rate", `${rates.rate}%`], ["Unemployment", `${rates.jobless}%`], ["Prices, on a year ago", `${rates.inflation >= 0 ? "+" : ""}${rates.inflation}%`]].map(([name, value]) => make("div", {}, make("small", {}, name), make("b", {}, value)))));
      const seen = [];
      for (let k = m; k >= Math.max(1, m - 14); k--) seen.push(...run.eventsIn(k).map((e) => ({ ...e, m: k })));
      if (!seen.length) put(make("p", {}, "Nothing that would trouble us, so far."));
      const trade = run.outside.clippings().slice(0, 8);
      if (trade.length) put(make("details", { className: "trade" }, make("summary", {}, `In the trade paper (${trade.length})`), make("p", { className: "note" }, "Our own small industry, as told by a paper that gets about half of it right. This part's invented, and so are the firms in it."), trade.map((t) => make("article", { className: "story" }, make("small", {}, run.ledger.nameOf(t.m)), make("h3", {}, t.title), make("p", {}, t.text)))));
      put(seen.map((e) => make("article", { className: "story" }, make("small", {}, run.ledger.nameOf(e.m)), make("h3", {}, e.title), make("p", {}, e.text), make("dl", {}, Object.entries(e.hits).flatMap(([where, text]) => [make("dt", {}, LANDS[where] ?? where), make("dd", {}, text)])), e.terms.map((term) => make("p", { className: "note" }, `${term}: ${GLOSSARY[term]}`)))));
    }

    // ---- people

    /** What you and somebody have said to each other, talk by talk, the latest first. */
    function spoken(p) {
      const talks = (run.state.talks ?? []).filter((t) => t.id === p.id && t.name === p.name).reverse();
      if (!talks.length) return p.lastTalk && make("section", {}, make("h3", {}, "Last time you spoke"), p.lastTalk.map((line) => make("p", {}, line.replace(/^You: /, `${p.first}: `).replace(/^Them: /, "You: "))));
      return make("section", { className: "spoken" }, make("h3", {}, "What you've said to each other"), talks.map((t, n) => make("details", { open: n === 0 }, make("summary", {}, `${run.ledger.nameOf(t.m)}: ${t.log.find(([by]) => by)?.[1].slice(0, 60) ?? "a few words"}`), t.log.map(([by, text]) => make("p", { className: by ? "mine" : "" }, make("b", {}, by ? "You: " : `${p.first}: `), text)))));
    }

    function staff() {
      if (viewing !== null) {
        const p = run.person(viewing);
        const facts = publicFacts(run, p);
        const boss = p.job.rank === 4 ? null : run.crew.people.find((q) => (p.job.rank === 3 ? q.job.rank === 4 : q.job.dept === (p.job.dept === "lobby" ? "hr" : p.job.dept) && (p.job.rank === 2 ? q.job.rank === 3 : q.job.rank === 2 && q.job.team === (p.job.dept === "lobby" ? "Office" : p.job.team))));
        put(make("button", { type: "button", className: "link", onclick: () => show("people") }, "← Everyone"), make("div", { className: "profile" }, portrait(p), make("div", {}, make("h2", {}, p.name), make("p", {}, p.job.title))),
          dataTable([["", ""], ["Team", p.job.team ?? "Leads the department"], ["Works", p.vacant ? "Hasn't started yet" : p.remote ? "From home" : "In the office"], ["Here for", facts.years], [p.job.rank > 2 ? "Total pay, from the filing" : "Pay band for the job", p.job.rank > 2 ? `$${facts.total}K a year, $${facts.salary}K of it salary` : `$${facts.low}K to $${facts.high}K a year${facts.bonus >= 0.3 ? ", before commission" : ""}`], ["Reports to", boss?.name ?? "The board"]]),
          spoken(p),
          make("p", { className: "note" }, "What people are like isn't in here. You'd have to meet them."));
        wondering.about(p);
        return;
      }
      const now = run.books;
      const extra = now.headcount - run.crew.people.length - 1; // you're one of them
      put(...heading("People", `${Math.max(now.headcount, run.crew.people.length + 1)} people work here, you among them.${extra > 0 ? ` These ${run.crew.people.length} are on this floor or answer to it, and ${extra} more ${extra === 1 ? "sits" : "sit"} on the floors above.` : ""}`));
      const org = orgPlan.orgAt(now.headcount);
      if (extra > 0) put(make("div", { className: "tiles" }, org.departments.map((d) => make("div", {}, make("small", {}, d.name), make("b", {}, String(d.size))))));
      for (const [dept, name] of [["executive", "Executive"], ["cfo", "Finance"], ["coo", "Operations"], ["sales", "Sales & Marketing"], ["hr", "People & Legal"], ["lobby", "Front desk"]])
        put(make("h3", {}, name), make("div", { className: "faces" }, run.crew.people.filter((p) => p.job.dept === dept).sort((a, b) => b.job.rank - a.job.rank).map((p) => make("button", { type: "button", onclick: () => show("people", p.id) }, badge(run, portrait, p.id)))));
    }

    function terms() {
      const known = run.state.terms.slice().sort((a, b) => a.localeCompare(b));
      const list = make("dl", { className: "glossary" });
      const fill = (text = "") => list.replaceChildren(...known.filter((t) => `${t} ${GLOSSARY[t]}`.toLowerCase().includes(text.toLowerCase())).flatMap((t) => [make("dt", {}, t), make("dd", {}, GLOSSARY[t])]));
      fill();
      put(...heading("Glossary", known.length ? `${known.length} terms so far. More come with the work and the news.` : "Empty. It fills up as terms come up in your work and in the news."), known.length ? make("input", { type: "search", placeholder: "Search", "aria-label": "Search the glossary", oninput: (e) => fill(e.target.value) }) : null, list);
    }

    // ---- my record

    function record() {
      const { state } = run.career;
      put(...heading("My record", `${run.career.title()}, on $${run.career.pay()}K a year.`));
      const kept = run.finance?.kept() ?? [];
      if (kept.length) put(make("details", { className: "starting", open: kept.length < 5 }, make("summary", {}, `What ${run.boss.first} has taught you (${kept.length})`), make("dl", {}, kept.flatMap((k) => [make("dt", {}, k.title), make("dd", {}, k.text)]))));
      if (!state.results.length) return put(nothing("record", "Nothing here yet. It fills up as your work comes back."));
      const trail = state.trail;
      if (trail.length > 1) put(make("div", { className: "charts" }, dataChart(trail.map((t) => [`Y${Math.ceil(t.n / 4)}Q${((t.n - 1) % 4) + 1}`, t.average]), { title: "Average mark each quarter", range: [0, 100], format: (v) => String(Math.round(v)) })));
      const skills = run.career.skills().filter((s) => s.count);
      put(make("h3", {}, "By subject"), make("div", { className: "bars" }, skills.map((s) => make("div", {}, make("span", {}, s.name), make("i", {}, make("b", { style: `width:${s.average}%` })), make("strong", {}, String(s.average)), make("small", {}, `${s.count} ${s.count === 1 ? "piece" : "pieces"}${s.change === null ? "" : `, ${s.change >= 0 ? "+" : "\u2212"}${Math.abs(s.change)} lately`}`)))));
      const sure = run.surely();
      if (sure.count) put(make("h3", {}, "How sure you were, and how right"), dataTable([["When you said", "Times", "You were right"], ...sure.rows.map((r) => [r.label, String(r.count), r.count ? `${r.right}%` : "\u2013"])]), make("p", {}, sure.say));
      if (state.reviews.length) put(make("h3", {}, "Yearly reviews"), state.reviews.slice().reverse().map((r) => make("article", { className: "story" }, make("h3", {}, `Year ${r.n / 4}: ${r.overall}`), make("p", {}, r.summary), make("p", {}, make("b", {}, "Goal: "), r.goal))));
    }

    function scrapbook() {
      put(...heading("Scrapbook", "What you'd show a friend, and what you wouldn't."));
      if (!scrapbookOf(run).any) return put(nothing("scrapbook", "Nothing glued in yet. Do something worth remembering, one way or the other."));
      put(...scrapbookPage(run, { open: (link) => show("work", link) }));
    }

    // ---- Quill: see quill.js

    let onQuill = null; // how to add to the page, while it's on the screen
    const quills = createQuillPage({
      run: () => run, helper, put: (...nodes) => put(...nodes), keep, toWork: (key) => show("work", key),
      redraw: (about) => { if (!root.hidden && app === "quill") { shownQuill = about; show("quill"); } },
      showing: () => (!root.hidden && app === "quill" ? onQuill : null),
    });
    function quill() {
      const about = shownQuill;
      shownQuill = null;
      onQuill = quills.page(about);
    }

    // ---- open and shut

    function open(name, item) {
      const fresh = run !== current();
      run = current();
      root.hidden = false;
      if (fresh || spotted !== run.state.month) spots = new Map();
      spotted = run.state.month;
      if (fresh || !name) app = "home";
      show(name ?? "home", item ?? null);
      if (!name) home.querySelector(".icons button")?.focus({ focusVisible: false });
      else if (!pane.contains(document.activeElement)) pane.focus(); // Quill's page is ready to be written on
    }
    function close(quiet = false) {
      if (!root.hidden) friction.leave();
      root.hidden = true;
      if (!quiet) onClose();
    }
    /** What's on the screen, as plain data, so that the page can be loaded again under the player's hands. */
    function where() {
      if (root.hidden || !run) return null;
      const item = typeof viewing === "string" || typeof viewing === "number" ? viewing : null;
      return { app, item, draft: app === "work" && item ? structuredClone(run.state.work[item]?.draft ?? null) : null, top: pane.scrollTop, cell: sheets.where() };
    }
    function back(spot) {
      const work = spot.draft && current().state.work[spot.item];
      if (work?.status === "open") work.draft = spot.draft; // it may be a second or two newer than the save
      open(spot.app, spot.item);
      sheets.back(spot.cell);
      pane.scrollTop = spot.top;
    }
    root.addEventListener("keydown", (e) => {
      e.stopPropagation(); // typing here mustn't walk the apprentice about
      if (e.key === "Escape") stepBack();
    });
    return { open, close, step: stepBack, where, back, tick: friction.tick, settle: () => !root.hidden && sheets.settle(), isOpen: () => !root.hidden, typing: () => root.contains(document.activeElement) && /INPUT|TEXTAREA/.test(document.activeElement.tagName), refresh: () => { if (root.hidden) return; const top = pane.scrollTop; show(app, viewing); pane.scrollTop = top; }, reset: () => { sheets.reset(); quills.reset(); helper.forget(); money.reset(); } };
  }

  /** Look through the post, what people have said about the work, the player's own notes and their conversations. */
  function searchPapers(run, text) {
    const words = text.toLowerCase().split(/\s+/).filter(Boolean);
    const list = [];
    const look = (m, title, from, body, open) => {
      const whole = `${title}\n${from}\n${body}`.toLowerCase();
      if (!words.every((word) => whole.includes(word))) return;
      const at = Math.max(0, String(body).toLowerCase().indexOf(words[0]) - 50);
      list.push({ m, title, from, open, bit: `${at ? "\u2026" : ""}${String(body).slice(at, at + 150).replace(/\s+/g, " ").trim()}${body.length > at + 150 ? "\u2026" : ""}` });
    };
    const { state } = run;
    for (const item of state.mail) look(item.m, item.subject, item.from === null ? "The office" : run.person(item.from).name, item.text, ["post", item.id]);
    for (const work of run.all()) if (work.status !== "later") for (const note of work.notes ?? []) look(work.given, work.title, `${note.name} told you`, note.say, ["work", work.status === "skipped" ? null : work.key]);
    for (const note of run.trail.notes) look(note.m, "Your own note", "In writing", note.text ?? "", ["trail"]);
    for (const talk of state.talks ?? []) for (const [by, said] of talk.log) look(talk.m, `A talk with ${talk.name}`, by ? "You said" : `${talk.name.split(" ")[0]} said`, said, ["people", talk.id]);
    return list.sort((a, b) => b.m - a.m).slice(0, 40);
  }

  /** How a surprise turned out: shared by the notebook and the computer. */
  function outcomeOf(run, portrait, result) {
    return [
      make("div", { className: `mark ${result.score >= 65 ? "good" : result.score >= 42 ? "fair" : "poor"}` }, make("strong", {}, String(result.score)), make("span", {}, result.late ? "Too late" : "In time")),
      twoThings(urgently(result)),
      make("section", { className: "brief" }, badge(run, portrait, run.boss.id), make("p", {}, result.reaction), ...paragraphs(result.ceo)),
      make("div", { className: "parts" }, make("div", { className: `part ${result.given === result.right ? "right" : "wrong"}` }, make("b", {}, result.given), make("p", {}, result.why), result.given === result.right ? "" : make("p", {}, `What was really going on: ${result.right}.`))),
      make("section", { className: "heard" }, make("h3", {}, "Who knew what"), result.clues.map(([title, text]) => make("blockquote", {}, make("p", {}, text), make("footer", {}, title)))),
      result.terms.length ? make("section", { className: "terms-new" }, make("h3", {}, "Words worth keeping"), make("dl", {}, result.terms.flatMap((term) => [make("dt", {}, term), make("dd", {}, GLOSSARY[term])]))) : null,
    ].filter(Boolean);
  }

  Object.assign(globalThis, { createDesk, outcomeOf, searchPapers, faceBadge: badge });
}
