// The computer on the player's desk. Everything to read or hand in is here: post, work, the
// books, the news, the people, the player's own record, and Quill. It covers the office while
// it is open, though the clock on a surprise keeps running.
{
  const UNITS = { "%": "%", $K: "thousand dollars", $M: "million dollars", $: "dollars", months: "months", weeks: "weeks", days: "days", people: "people", x: "times" };
  const PAY = { 4: [420, 640], 3: [250, 340], 2: [118, 176], 1: [58, 112] };

  /** A name and a face, small. */
  function badge(run, portrait, id, extra = "") {
    const p = run.person(id);
    return make("div", { className: "badge" }, portrait(p), make("div", {}, make("b", {}, p.name), make("span", {}, extra || p.job.title)));
  }

  /** What anybody could look up: what they're paid, near enough, and how long they've been here. */
  function publicFacts(run, p) {
    const d = createDice(createRandom(seedFrom(run.seed, `pay-${p.name}`)));
    const [low, high] = PAY[p.job.rank];
    const boost = /Engineer|Developer|Engineering/.test(p.job.title) ? 24 : 0;
    const joined = run.state.left.filter((x) => x.id === p.id).at(-1)?.n;
    const before = joined ? 0 : Math.round(d.between(p.job.rank * 0.4, p.job.rank * 2 + (p.age === "old" ? 4 : 1)) * 10) / 10;
    const years = joined ? (run.state.month - joined) / 12 : before + (run.state.month - 1) / 12;
    return { pay: d.int(low, high, 2) + boost, years: years < 1 ? "Under a year" : `${Math.floor(years)} ${Math.floor(years) < 2 ? "year" : "years"}` };
  }

  /**
   * `run()` is the game in play. `onMonth` ends the month; `keep` saves. `helper` is Quill.
   * Open with open(), at an app if one is named.
   */
  function createDesk({ root, run: current, portrait, helper, onHard, onChair, onPodium, onOne, onCounsel, onMonth, onClose, keep, effect, google, onTalks, onOracle, onCrisis }) {
    let app = "post";
    let viewing = null; // the piece of work or the message open
    let talkWithQuill = [];
    let level = "basic";
    let run = null;
    const pane = make("div", { className: "pane", tabIndex: -1 });
    const side = make("nav", { "aria-label": "Apps" });
    const clock = make("div", { className: "clock" });
    root.append(make("div", { className: "screen" }, make("header", {}, make("b", {}, "Desk"), clock, make("button", { type: "button", className: "close", onclick: () => close() }, "Get up")), side, pane));

    const files = createFiles({ run: () => run, show: (name, item) => !root.hidden && show(name, item), keep, google });
    const sheets = createSheets({ run: () => run, keep, google, effect, ask: (about) => { shownQuill = about; show("quill"); } });
    let shownQuill = null; // a piece of finance work that Quill has been asked to look at
    const bargain = createBargain({ run: () => run, portrait, put: (...nodes) => put(...nodes), show, keep, badge, onTalks, onOracle });
    const quietly = createQuietly({ run: () => run, portrait, put: (...nodes) => put(...nodes), show: (name, item) => !root.hidden && show(name, item), keep, effect });
    const helped = createAnalystPage({ run: () => run, portrait, show: (name, item) => show(name, item), keep, effect });
    const standing = createPodiumPage({ run: () => run, portrait, google, put: (...nodes) => put(...nodes), show: (name, item) => !root.hidden && show(name, item), keep, onPodium: (item, how) => onPodium(item, how) });
    const paper = createTrailPage({ run: () => run, google, keep, show: (name) => show(name) });
    const APPS = [
      ["post", "Post", () => post()], ["work", "Work", () => work()], ["files", "Files", () => files.page(viewing, put, heading)], ["analyst", "Your analyst", () => helped.page(put, heading)], ["trail", "In writing", () => paper.page(put, heading)], ["month", "Calendar", () => calendar()], ["books", "The books", () => books()], ["sales", "Customers", () => customers()],
      ["news", "World news", () => news()], ["people", "People", () => staff()], ["terms", "Glossary", () => terms()], ["record", "My record", () => record()], ["quill", "Quill, the helper", () => quill()],
    ];

    function show(name = app, item = null) {
      app = name;
      viewing = item;
      const todo = run.open().length + run.sidelined.waiting().length + run.podium.waiting().length + (run.finance?.waiting().length ?? 0);
      const unread = run.unread();
      clock.textContent = `${run.ledger.nameOf(run.state.month)} · Year ${Math.ceil(run.quarter() / 4)}, quarter ${((run.quarter() - 1) % 4) + 1}`;
      side.replaceChildren(...APPS.filter(([id]) => id !== "analyst" || run.analyst.me()).map(([id, label]) => {
        const count = id === "post" ? unread : id === "work" ? todo : id === "analyst" ? run.analyst.jobs().filter((job) => job.status === "back").length : 0;
        return make("button", { type: "button", className: id === app ? "on" : "", "aria-current": id === app ? "page" : null, onclick: () => show(id) }, label, count ? make("i", {}, String(count)) : null);
      }));
      pane.className = `pane ${app}`;
      pane.replaceChildren();
      APPS.find(([id]) => id === app)[2]();
      pane.scrollTop = 0;
    }
    const put = (...nodes) => pane.append(...nodes.flat().filter(Boolean));
    const heading = (text, note) => [make("h2", {}, text), note && make("p", { className: "note" }, note)];

    // ---- post

    function post() {
      const { mail } = run.state;
      const open = viewing && mail.find((item) => item.id === viewing);
      if (open) {
        open.read = true;
        const whole = open.task && run.task(open.task);
        put(
          make("button", { type: "button", className: "link", onclick: () => show("post") }, "← All post"),
          make("h2", {}, open.subject), open.from !== null && badge(run, portrait, open.from), ...paragraphs(open.text),
          whole?.table && dataTable(whole.table),
        );
        if (open.task) put(make("button", { type: "button", onclick: () => show("work", open.task) }, run.state.work[open.task].status === "open" ? "Work on this" : "See how it went"));
        if (open.hard !== null && open.hard !== undefined) put(run.hard.list[open.hard].status === "waiting" ? sitting(run.hard.list[open.hard]) : make("p", { className: "note" }, "That's over now."));
        if (open.kind === "sign") quietly.sign(open);
        if (open.kind === "ease") put(make("button", { type: "button", onclick: () => show("work", `ease:${open.ease}`) }, run.sidelined.state.cases[open.ease].status === "open" ? "Decide what to do" : "Go through it again"));
        if (open.kind === "crisis" && run.crises.view()) put(make("button", { type: "button", onclick: () => { close(true); onCrisis(); } }, "Open the file"));
        if (open.trouble !== null && open.trouble !== undefined) put(run.trouble.list[open.trouble].status === "called" ? summoned(run.trouble.list[open.trouble]) : make("p", { className: "note" }, "That's over now."));
        if (open.paper) put(make("button", { type: "button", onclick: () => show("files", open.paper) }, "Read it"));
        if (open.chair !== null && open.chair !== undefined) put(chair(run.chairing.list[open.chair]));
        if (open.podium !== null && open.podium !== undefined) put(make("button", { type: "button", onclick: () => show("work", `podium:${open.podium}`) }, run.podium.list[open.podium].status === "open" ? "Work on it" : "See how it went"));
        if (open.kind === "surprise" && run.state.surprise) put(make("p", { className: "note" }, "The answer isn't in this computer. Get up and ask, then report back from the notebook (J)."));
        return;
      }
      put(...heading("Post"));
      if (!mail.length) put(make("p", {}, "Nothing yet."));
      put(make("ul", { className: "list" }, mail.slice().reverse().map((item) => {
        const from = item.from === null ? "The office" : run.person(item.from).name;
        const state = item.task && run.state.work[item.task]?.status;
        return make("li", {}, make("button", { type: "button", className: item.read ? "" : "new", onclick: () => show("post", item.id) },
          make("b", {}, item.subject), make("span", {}, from), make("small", {}, run.ledger.nameOf(item.m)), state === "open" ? make("i", {}, "To do") : state === "done" ? make("i", { className: "done" }, "Done") : null));
      })));
    }

    // ---- work

    /** A meeting to run, or what somebody says about it afterwards. */
    function chair(item) {
      if (item.status === "waiting") return make("div", { className: "row" }, make("button", { type: "button", onclick: () => { close(true); onChair(item); } }, "Plan it and hold it"));
      const box = make("div", { className: "choices" });
      const { blame } = item;
      if (blame?.open) box.append(...run.chairing.answers(item).map(([how, text]) => make("button", { type: "button", onclick: () => { run.chairing.answer(item, how); keep(); show("post", viewing); } }, text)));
      else if (blame?.reply) box.append(make("p", { className: "note" }, { note: "You sent the CEO your note.", own: "You took it on yourself.", deny: "You said that they'd been told." }[blame.how]), badge(run, portrait, run.boss.id), make("p", {}, blame.reply));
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
        make("b", {}, item.title), make("span", {}, AREAS[item.area]), make("small", {}, due(item)), item.first ? make("i", {}, "Second go") : item.critical > 2 ? make("i", { className: "urgent" }, "Matters") : item.draft ? make("i", {}, "Begun") : null)))));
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
      const draft = (item.draft ??= { calc: [], pick: null, rank: t.pile?.slice() ?? null, split: [], spot: [], text: "" });
      const save = () => keep(true);
      put(
        make("button", { type: "button", className: "link", onclick: () => show("work") }, "← All work"),
        make("h2", {}, t.title), make("p", { className: "note" }, `${AREAS[item.area]} · ${due(item)}${item.critical > 2 ? ` · The ${run.ceo.job} says that this one matters` : ""}`),
        make("section", { className: "brief" }, badge(run, portrait, run.boss.id), ...paragraphs(t.brief)), t.table && dataTable(t.table),
        item.first && secondGo(item), helping(key), ...(t.book ? sheets.panel(key, { ...t, redo: Boolean(item.first) }, draft, save) : files.panel(key, t, draft, save)), helped.panel(key),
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
      if (!t.board) form.append(make("fieldset", {}, make("legend", {}, make("label", { htmlFor: "why" }, t.write || t.ask || "Tell me why.")), words, count));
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

    /** A worked example or a hint, for those who are new to the subject: see mentoring.js. */
    function helping(key) {
      const help = run.help(key);
      if (!help) return null;
      const p = help.by === "ceo" ? run.boss : run.headOf(help.by);
      if (help.kind === "hint") return make("section", { className: "help hint" }, badge(run, portrait, p.id, "A thought before you start"), make("p", {}, help.text));
      return make("details", { className: "help", open: true }, make("summary", {}, `How ${p.first} would go about one like this`), badge(run, portrait, p.id), ...paragraphs(help.text), make("p", { className: "note" }, "It's about something else on purpose. Borrow the method."));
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
          note.textContent = ["absent", "not_granted"].includes(made.failed) ? "This needs Claude, which the game can't reach here. What the CEO thinks is below." : "That didn't work this time. Try again in a minute.";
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
        make("section", { className: "brief" }, badge(run, portrait, run.boss.id), make("p", {}, result.reaction), w.remark && make("p", {}, w.remark)),
        w.plain - w.score >= 3 && make("p", { className: "note" }, `More is expected of you now. In your first year this reasoning would have earned ${w.plain}. Today it earns ${w.score}.`),
        !sealed && echoed(result.echo),
      );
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
      if (result.parts.length) put(list);
      if (w.fixes?.length) put(make("section", {}, make("h3", {}, "Look again at"), fixes(w.fixes)));
      if (result.hunch) put(make("section", { className: "hunch" }, make("h3", {}, result.hunch.kind === "sure" ? (result.hunch.level ? `You said you were ${result.hunch.level}% sure` : "How sure you were") : "What you were assuming"), result.hunch.text && make("blockquote", {}, make("p", {}, result.hunch.text)), make("p", {}, result.hunch.say), make("p", { className: "note" }, result.hunch.points ? `That ${result.hunch.points > 0 ? "added" : "cost you"} ${Math.abs(result.hunch.points)} ${Math.abs(result.hunch.points) === 1 ? "point" : "points"}.` : "It made no difference to the mark.")));
      put(helped.after(item.key));
      if (t.book && answer?.paper?.edits) put(sheets.beside(item.key, t, answer, sealed));
      else if (answer?.paper) put(make("p", {}, "You sent: ", answer.paper.url ? files.link(answer.paper, answer.paper.title) : answer.paper.title));
      if (answer?.text) put(make("section", {}, make("h3", {}, "What you wrote"), make("blockquote", {}, ...paragraphs(answer.text))));
      put(make("section", {}, w.strong && make("p", {}, make("b", {}, "Best in it: "), w.strong), w.better && make("p", {}, make("b", {}, "To improve: "), w.better)));
      if (sealed) {
        const may = run.mayRedo(item.key);
        put(make("section", { className: "view again" }, make("h3", {}, may ? "Do you want another go?" : "What I think"), make("p", {}, "You have until the end of the month. What you gain counts for a little over half, and you learn all of it. Or I can show you how I'd have done it, and the mark stays."), make("div", { className: "row" },
          may && make("button", { type: "button", onclick: () => { run.redo(item.key); keep(); show("work", item.key); } }, "Take another go at it"), make("button", { type: "button", onclick: () => { run.reveal(item.key); keep(); show("work", item.key); } }, "Show me how you'd do it"))));
        return put(termList(result.terms), w.by === "skim" && answer?.text ? make("p", { className: "note" }, "The writing was only checked for a few points, because the game couldn't reach Claude.") : null);
      }
      put(mastered(item.key));
      put(make("section", { className: "view" }, make("h3", {}, "What I think"), ...paragraphs(t.ceo)));
      put(make("section", {}, make("h3", {}, "Good answers tend to mention"), make("ul", { className: "ticks" }, w.found.map((f) => make("li", { className: f.ok ? "ok" : "" }, f.label)))));
      if (t.clues) put(make("section", { className: "heard" }, make("h3", {}, t.dispute ? "Who knew how the figures were made" : "What people had to say"), t.clues.map(([who, text]) => make("blockquote", {}, make("p", {}, text), make("footer", {}, typeof who === "number" ? run.person(who).name : who)))));
      if (t.views) put(make("section", { className: "heard" }, make("h3", {}, "Where the others stood"), Object.entries(t.views).map(([dept, view]) => make("blockquote", {}, make("p", {}, view), make("footer", {}, `${run.headOf(dept).name}, ${run.headOf(dept).job.title}`)))));
      put(termList(result.terms));
      if (result.legwork) put(make("p", { className: "note" }, `Asking around added ${result.legwork} ${result.legwork === 1 ? "point" : "points"}.`));
      if (w.by === "skim" && answer?.text) put(make("p", { className: "note" }, result.failed === "absent" || result.failed === "not_granted" ? "The writing was only checked for the points above, because the game can't reach Claude. It couldn't judge whether the argument holds." : "The writing was only checked for the points above, because Claude didn't answer this time."));
      const next = run.open()[0];
      put(make("div", { className: "row" }, next ? make("button", { type: "button", onclick: () => show("work", next.key) }, `Next: ${next.title}`) : make("button", { type: "button", onclick: () => show("month") }, "To the calendar")));
    }

    function surprised(item) {
      const s = SURPRISES.find((x) => x.id === item.id);
      put(make("button", { type: "button", className: "link", onclick: () => show("work") }, "← All work"), make("h2", {}, item.title), ...paragraphs(s.brief), ...outcomeOf(run, portrait, item.result));
    }

    // ---- the calendar

    function calendar() {
      const m = run.state.month;
      const n = run.quarter();
      put(...heading("Calendar", `${run.career.title()}. ${60 - m} ${60 - m === 1 ? "month" : "months"} to go.`));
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
      put(make("h3", {}, "Every month for five years"), make("div", { className: "years" }, Array.from({ length: 5 }, (_, y) => make("div", {}, make("small", {}, `Year ${y + 1}`), Array.from({ length: 12 }, (_, k) => make("i", { className: y * 12 + k + 1 < m ? "gone" : y * 12 + k + 1 === m ? "now" : "", title: run.ledger.nameOf(y * 12 + k + 1) }))))));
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
      put(...heading("World news", "What has happened, and where it reaches a company like ours. All of it is real."));
      if (rates) put(make("div", { className: "tiles" }, [["Central bank rate", `${rates.rate}%`], ["Unemployment", `${rates.jobless}%`], ["Prices, on a year ago", `${rates.inflation >= 0 ? "+" : ""}${rates.inflation}%`]].map(([name, value]) => make("div", {}, make("small", {}, name), make("b", {}, value)))));
      const seen = [];
      for (let k = m; k >= Math.max(1, m - 14); k--) seen.push(...run.eventsIn(k).map((e) => ({ ...e, m: k })));
      if (!seen.length) put(make("p", {}, "Nothing that would trouble us, so far."));
      put(seen.map((e) => make("article", { className: "story" }, make("small", {}, run.ledger.nameOf(e.m)), make("h3", {}, e.title), make("p", {}, e.text), make("dl", {}, Object.entries(e.hits).flatMap(([where, text]) => [make("dt", {}, LANDS[where] ?? where), make("dd", {}, text)])), e.terms.map((term) => make("p", { className: "note" }, `${term}: ${GLOSSARY[term]}`)))));
    }

    // ---- people

    function staff() {
      if (viewing !== null) {
        const p = run.person(viewing);
        const facts = publicFacts(run, p);
        const boss = p.job.rank === 4 ? null : run.crew.people.find((q) => (p.job.rank === 3 ? q.job.rank === 4 : q.job.dept === (p.job.dept === "lobby" ? "hr" : p.job.dept) && (p.job.rank === 2 ? q.job.rank === 3 : q.job.rank === 2 && q.job.team === (p.job.dept === "lobby" ? "Office" : p.job.team))));
        put(make("button", { type: "button", className: "link", onclick: () => show("people") }, "← Everyone"), make("div", { className: "profile" }, portrait(p), make("div", {}, make("h2", {}, p.name), make("p", {}, p.job.title))),
          dataTable([["", ""], ["Team", p.job.team ?? "Leads the department"], ["Works", p.remote ? "From home" : "In the office"], ["Here for", facts.years], [p.job.rank > 2 ? "Total pay, from the filing" : "Pay band for the job", p.job.rank > 2 ? `$${facts.pay}K a year` : `$${Math.floor(facts.pay / 10) * 10}K to $${Math.floor(facts.pay / 10) * 10 + 20}K a year`], ["Reports to", boss?.name ?? "The board"]]),
          p.lastTalk && make("section", {}, make("h3", {}, "Last time you spoke"), p.lastTalk.map((line) => make("p", {}, line.replace(/^You: /, `${p.first}: `).replace(/^Them: /, "You: ")))),
          make("p", { className: "note" }, "What people are like isn't in here. You'd have to meet them."));
        return;
      }
      const now = run.books;
      const extra = now.headcount - run.crew.people.length - 1; // you're one of them
      put(...heading("People", `${Math.max(now.headcount, run.crew.people.length + 1)} people work here, you among them.${extra > 0 ? ` These ${run.crew.people.length} are on this floor or answer to it, and ${extra} more ${extra === 1 ? "sits" : "sit"} on the floors above.` : ""}`));
      const org = orgPlan.orgAt(now.headcount);
      if (extra > 0) put(dataTable([["Department", "People"], ...org.departments.map((d) => [d.name, d.size])]));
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
      if (!state.results.length) return put(make("p", {}, "Nothing here yet. It fills up as your work comes back."));
      const trail = state.trail;
      if (trail.length > 1) put(make("div", { className: "charts" }, dataChart(trail.map((t) => [`Y${Math.ceil(t.n / 4)}Q${((t.n - 1) % 4) + 1}`, t.average]), { title: "Average mark each quarter", range: [0, 100], format: (v) => String(Math.round(v)) })));
      const skills = run.career.skills().filter((s) => s.count);
      put(make("h3", {}, "By subject"), make("div", { className: "bars" }, skills.map((s) => make("div", {}, make("span", {}, s.name), make("i", {}, make("b", { style: `width:${s.average}%` })), make("strong", {}, String(s.average)), make("small", {}, `${s.count} ${s.count === 1 ? "piece" : "pieces"}${s.change === null ? "" : `, ${s.change >= 0 ? "+" : "\u2212"}${Math.abs(s.change)} lately`}`)))));
      const sure = run.surely();
      if (sure.count) put(make("h3", {}, "How sure you were, and how right"), dataTable([["When you said", "Times", "You were right"], ...sure.rows.map((r) => [r.label, String(r.count), r.count ? `${r.right}%` : "\u2013"])]), make("p", {}, sure.say));
      if (state.reviews.length) put(make("h3", {}, "Yearly reviews"), state.reviews.slice().reverse().map((r) => make("article", { className: "story" }, make("h3", {}, `Year ${r.n / 4}: ${r.overall}`), make("p", {}, r.summary), make("p", {}, make("b", {}, "Goal: "), r.goal))));
      if (state.moments.length) put(make("h3", {}, "Moments"), make("ul", { className: "moments" }, state.moments.slice().reverse().map((x) => make("li", { className: x.kind }, make("small", {}, `Year ${Math.ceil(x.n / 4)}, quarter ${((x.n - 1) % 4) + 1}`), ` ${x.text}`))));
    }

    // ---- Quill

    function quill() {
      const log = make("div", { className: "log", "aria-live": "polite" });
      const picture = (url) => make("img", { src: url, alt: "The picture you showed Quill" });
      const say = (who, text, pictures = []) => log.appendChild(make("div", { className: who }, ...pictures.map(picture), ...(text ? paragraphs(text) : [])));
      if (!talkWithQuill.length) say("quill-says", `I'm Quill. I know the org chart, how a subscription business makes its money, and a fair amount about why sensible people do foolish things. I know nothing of what goes on in here until you tell me or show me. ${run.finance ? `Ask me what anything means and why anybody cares, and I'll go on for as long as you like. The sums are yours. ${run.boss.first} had a word with me.` : "Ask, and I'll give you the reason along with the answer."}`);
      for (const { who, text, pictures } of talkWithQuill) say(who, text, pictures);
      let busy = false;
      let about = shownQuill; // goes along with the first question, and then it's in what Quill remembers
      shownQuill = null;
      let held = []; // pictures about to be sent: { blob, url }
      const tray = make("div", { className: "tray", hidden: true });
      const trouble = make("p", { className: "note", role: "status", hidden: true });
      const complain = (text) => {
        trouble.hidden = !text;
        trouble.textContent = text;
      };
      const showTray = () => {
        tray.hidden = !held.length;
        tray.replaceChildren(...held.map((item) => make("span", {}, picture(item.url), make("button", { type: "button", "aria-label": "Take this picture out", onclick: () => { held = held.filter((other) => other !== item); showTray(); line.focus(); } }, "×"))));
      };
      async function take(files) {
        const images = [...files].filter((file) => file.type.startsWith("image/"));
        if (!images.length) return;
        const sight = await helper.sight();
        if (!sight) return complain("Quill can't look at pictures here. That needs the version of BizSim on claude.ai, and your permission.");
        const good = images.filter((file) => file.size < quillParts.LARGE && (!sight.mediaTypes || sight.mediaTypes.includes(file.type)));
        complain(good.length < images.length ? "Quill can only open PNG, JPEG, WebP and GIF pictures under 20 MB." : held.length + good.length > quillParts.PICTURES ? `Quill can look at ${quillParts.PICTURES} pictures at a time.` : "");
        held = [...held, ...good.map((blob) => ({ blob, url: URL.createObjectURL(blob) }))].slice(0, quillParts.PICTURES);
        showTray();
        line.focus();
      }
      const line = make("textarea", {
        rows: 2, maxLength: 3000, placeholder: "Ask Quill. Enter sends it. You can paste a screenshot too", "aria-label": "Ask Quill",
        onkeydown: (e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); form.requestSubmit(); } },
        onpaste: (e) => { if (e.clipboardData?.files.length) { e.preventDefault(); take(e.clipboardData.files); } },
      });
      const chooser = make("input", { type: "file", accept: "image/png,image/jpeg,image/webp,image/gif", multiple: true, hidden: true, onchange: () => { take(chooser.files); chooser.value = ""; } });
      const form = make("form", {
        className: "row", async onsubmit(e) {
          e.preventDefault();
          const text = line.value.trim();
          if ((!text && !held.length) || busy) return;
          busy = true;
          const sent = held;
          held = [];
          showTray();
          complain("");
          line.value = "";
          const pictures = sent.map((item) => item.url);
          say("you-say", text, pictures);
          const box = say("quill-says thinking", "");
          log.scrollTop = log.scrollHeight;
          run.askedQuill(text || "(showed it a picture)");
          const sheet = about;
          about = null;
          const { say: said } = await helper.answer(text, { level, about: sheet, finance: Boolean(run.finance), images: sent.map((item) => item.blob), onText: ({ text: part }) => { box.replaceChildren(...paragraphs(part)); log.scrollTop = log.scrollHeight; } });
          box.className = "quill-says";
          box.replaceChildren(...paragraphs(said));
          talkWithQuill.push({ who: "you-say", text, pictures }, { who: "quill-says", text: said });
          talkWithQuill = talkWithQuill.slice(-30);
          log.scrollTop = log.scrollHeight;
          busy = false;
        },
      }, line, chooser, make("button", { type: "button", className: "show", title: "Show Quill a picture", onclick: () => chooser.click() }, "Picture"), make("button", { type: "submit" }, "Ask"));
      const option = (id, label) => make("button", { type: "button", "aria-pressed": String(level === id), className: level === id ? "on" : "", onclick(e) { level = id; for (const b of e.target.parentNode.children) { b.className = b === e.target ? "on" : ""; b.setAttribute("aria-pressed", String(b === e.target)); } } }, label);
      const whole = make("div", {
        className: "whole",
        ondragover: (e) => { if ([...e.dataTransfer.types].includes("Files")) { e.preventDefault(); whole.classList.add("over"); } },
        ondragleave: () => whole.classList.remove("over"),
        ondrop: (e) => { e.preventDefault(); whole.classList.remove("over"); take(e.dataTransfer.files); },
      }, log, tray, trouble, form);
      if (about) put(make("button", { type: "button", className: "link", onclick: () => show("work", about.key) }, `← Back to "${about.title}"`));
      put(...heading("Quill", about ? `Quill can see your sheet for "${about.title}", as it stands now. It'll tell you what a line means, why it matters, and roughly where to look. It won't do it for you.` : null), make("div", { className: "toggle", role: "group", "aria-label": "How hard Quill thinks" }, option("basic", "Basic: quick"), option("advanced", "Advanced: thinks harder")), whole);
      log.scrollTop = log.scrollHeight;
      line.focus();
    }

    // ---- open and shut

    function open(name, item) {
      run = current();
      root.hidden = false;
      show(name ?? (run.unread() ? "post" : "work"), item ?? null);
      pane.focus();
    }
    function close(quiet = false) {
      root.hidden = true;
      if (!quiet) onClose();
    }
    root.addEventListener("keydown", (e) => {
      e.stopPropagation(); // typing here mustn't walk the apprentice about
      if (e.key === "Escape") close();
    });
    return { open, close, isOpen: () => !root.hidden, typing: () => root.contains(document.activeElement) && /INPUT|TEXTAREA/.test(document.activeElement.tagName), refresh: () => !root.hidden && show(), reset: () => { sheets.reset(); talkWithQuill = []; helper.forget(); } };
  }

  /** How a surprise turned out: shared by the notebook and the computer. */
  function outcomeOf(run, portrait, result) {
    return [
      make("div", { className: `mark ${result.score >= 65 ? "good" : result.score >= 42 ? "fair" : "poor"}` }, make("strong", {}, String(result.score)), make("span", {}, result.late ? "Too late" : "In time")),
      make("section", { className: "brief" }, badge(run, portrait, run.boss.id), make("p", {}, result.reaction), ...paragraphs(result.ceo)),
      make("div", { className: "parts" }, make("div", { className: `part ${result.given === result.right ? "right" : "wrong"}` }, make("b", {}, result.given), make("p", {}, result.why), result.given === result.right ? "" : make("p", {}, `What was really going on: ${result.right}.`))),
      make("section", { className: "heard" }, make("h3", {}, "Who knew what"), result.clues.map(([title, text]) => make("blockquote", {}, make("p", {}, text), make("footer", {}, title)))),
      result.terms.length ? make("section", { className: "terms-new" }, make("h3", {}, "Words worth keeping"), make("dl", {}, result.terms.flatMap((term) => [make("dt", {}, term), make("dd", {}, GLOSSARY[term])]))) : null,
    ].filter(Boolean);
  }

  Object.assign(globalThis, { createDesk, outcomeOf, faceBadge: badge });
}
