// The sheet that goes with a piece of finance work: drawn inside the assignment, kept with the
// draft, handed in with it, and, where Google can be reached, tied to a real Google Sheet. A
// change made on either side turns up on the other: from here at once, from there when the
// player comes back to the game.
{
  /** `run()` is the game in play, `keep` saves, `ask(text)` shows something to Quill. */
  function createSheets({ run, keep, google, effect = () => {}, ask }) {
    let online = null; // not known yet
    let live = null; // the sheet on the screen: { key, view, pull }
    const books = new Map();

    /** A workbook doesn't change once it has been set, so it's made once. */
    function bookOf(key) {
      const mine = run();
      const at = `${mine.seed}/${key}`;
      if (!books.has(at)) {
        const t = mine.task(key);
        books.set(at, FINBOOKS[t.book].book(t.x, { ...mine.who(), development: mine.holder("Corporate Development Lead")?.name }));
      }
      return books.get(at);
    }
    const stateOf = (draft) => (draft.sheet ??= { edits: {}, known: {}, google: null });

    globalThis.addEventListener?.("focus", () => live?.pull());

    function panel(key, t, draft, save) {
      const book = bookOf(key);
      const sheet = stateOf(draft);
      const mine = run();
      const box = make("section", { className: "papers bench" });
      const status = make("p", { className: "note", role: "status" });
      const row = make("div", { className: "row" });
      let pending = new Set();
      let timer = 0;
      let busy = Promise.resolve();
      const says = (text) => (status.textContent = text);

      /** What was typed here goes to the Google copy, a moment later. */
      function push(keys) {
        if (!sheet.google || sheet.google.apart) return;
        for (const k of keys) pending.add(k);
        clearTimeout(timer);
        timer = setTimeout(flush, 1200);
      }
      function flush() {
        clearTimeout(timer);
        if (!pending.size || !sheet.google || sheet.google.apart) return busy;
        const keys = pending;
        pending = new Set();
        const tabs = new Map();
        const calc = view.calc();
        for (const k of keys) {
          const cut = k.lastIndexOf("!");
          const { row: r, col } = formulaParts.point(k.slice(cut + 1));
          const tab = k.slice(0, cut);
          tabs.set(tab, [...(tabs.get(tab) ?? []), { row: r, col, text: String(calc.raw(tab, r, col) ?? "") }]);
        }
        busy = busy.then(async () => {
          try {
            for (const [tab, cells] of tabs) await google.writeCells(sheet.google.id, tab, cells);
            says("Your Google copy is up to date.");
          } catch (error) {
            sheet.google.apart = true;
            says(`${error.message} From now on this sheet and the Google copy go their own ways.`);
            links();
          }
        });
        return busy;
      }
      /** And what was changed there comes back. */
      async function pull(quiet = true) {
        if (!sheet.google || mine !== run() || !box.isConnected) return;
        await flush();
        try {
          const tabs = await google.readCells(sheet.google.id, book.sheets.filter((s) => !s.locked).map((s) => s.name));
          if (pending.size) return; // typed something meanwhile, and that's newer
          view.finish();
          const changed = takeIn(book, sheet.edits, sheet.known, tabs);
          if (changed) {
            view.refresh();
            save();
            says(`${changed} ${changed === 1 ? "cell" : "cells"} brought back from Google.`);
          } else if (!quiet) says("Nothing has changed in Google since.");
        } catch (error) {
          if (!quiet) says(error.message);
        }
      }
      function links() {
        const it = sheet.google;
        row.replaceChildren(...[
          it && make("a", { className: "out", href: it.url, target: "_blank", rel: "noopener" }, "Open it in Google Sheets"),
          it && make("button", { type: "button", onclick: () => pull(false) }, "Fetch what I changed there"),
          online && (!it || it.apart) && make("button", { type: "button", async onclick(e) {
            const button = e.target;
            button.disabled = true;
            view.finish();
            says("Making a Google Sheet");
            try {
              const made = await google.sheet(filledIn(book, sheet.edits));
              sheet.google = { id: made.id, url: made.url };
              (mine.state.files ??= []).push({ ...made, mark: null, m: mine.state.month, tab: book.hand });
              pending.clear();
              save();
              says("It's in your Drive. Change either one, and the other follows.");
            } catch (error) {
              says(error.message);
            }
            links();
          } }, it ? "Make a fresh Google copy" : "Work on it in Google Sheets"),
          !online && online !== null && make("button", { type: "button", async onclick() {
            view.finish();
            const href = URL.createObjectURL(new Blob([await excel(filledIn(book, sheet.edits))], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }));
            make("a", { href, download: `${book.title}.xlsx` }).click();
            setTimeout(() => URL.revokeObjectURL(href), 5000);
          } }, "Save as an Excel file"),
          make("button", { type: "button", onclick: () => { view.finish(); ask({ key, title: t.title, text: context(t, draft) }); } }, "Ask Quill about this"),
        ].filter(Boolean));
      }

      const view = createSheetView({ book, edits: sheet.edits, known: sheet.known, onChange: (keys) => { save(); push(keys); } });
      live = { key, pull, view, box };
      if (online === null) google.ready().then((yes) => { online = yes; links(); });
      links();
      box.append(make("h3", {}, t.redo ? "Your sheet, as you left it" : "The sheet"), make("p", {}, `Fill in the yellow cells of the tab called "${book.hand}". Begin a formula with =, and press a cell to point at it. It's kept as you go.`), view.node, row, status,
        make("details", {}, make("summary", {}, "Keys, and what the formulas can do"), make("p", {}, "Arrows move, typing writes, Enter goes down and Tab goes across. Shift with the arrows chooses a stretch of cells. Ctrl+D copies the top one down, Ctrl+R copies across, Ctrl+Z takes it back. A dollar sign pins a row or a column when a formula is copied, as in $B$4."), make("p", {}, `It knows ${formulaParts.FUNCTIONS.join(", ")}.`)));
      box.finish = () => view.finish();
      return [box];
    }

    /** What Quill may see: the brief and the sheet as it stands, with nothing about what's right. */
    function context(t, draft) {
      const book = bookOf(t.key);
      const calc = createCalc(book.sheets, stateOf(draft).edits, stateOf(draft).known);
      return `THE ASSIGNMENT, "${t.title}"\n${t.brief}\n\n${book.sheets.filter((s) => s.locked && s.rows.length < 60).map((s) => `TAB "${s.name}" (given)\n${gridText(calc.grid(s.name), 3500)}`).join("\n\n")}\n\nTAB "${book.hand}" (theirs, formulas in braces)\n${gridText(calc.grid(book.hand), 6000)}`;
    }

    /** The sheet that's handed in: every cell, and a way to change one and see what follows. */
    async function gather(t, draft) {
      if (live?.key === t.key) await live.pull();
      const book = bookOf(t.key);
      const { edits, known, google: there } = stateOf(draft);
      if (!Object.keys(edits).length) return null;
      const grid = createCalc(book.sheets, edits, known).grid(book.hand);
      return { title: book.title, kind: "sheet", url: there?.url ?? null, grid, text: gridText(grid), edits: { ...edits }, live: (more) => createCalc(book.sheets, { ...edits, ...more }, known).grid(book.hand) };
    }

    /** After it's marked: theirs, and how the CFO would have done it, a click apart. */
    function beside(key, t, answer, sealed) {
      const book = bookOf(key);
      const theirs = answer?.paper?.edits ?? {};
      const box = make("section", { className: "papers bench" });
      const show = (which) => {
        const view = createSheetView({ book, edits: which === "mine" ? { ...theirs } : FINBOOKS[t.book].solve(t.x), still: true });
        const button = (id, label) => make("button", { type: "button", className: which === id ? "on" : "", "aria-pressed": String(which === id), onclick: () => show(id) }, label);
        box.replaceChildren(make("h3", {}, "The sheet"), sealed ? null : make("div", { className: "toggle", role: "group", "aria-label": "Whose sheet" }, button("mine", "Yours"), button("theirs", `How ${run().boss.first} would build it`)), sealed ? "" : make("p", { className: "note" }, which === "mine" ? "As you handed it in. Press a cell to see what's behind it." : "Press any cell to see the formula in it."), view.node);
        for (const node of [...box.childNodes]) if (node.nodeType === 3) node.remove();
      };
      show("mine");
      return box;
    }

    /** Where in the sheet the player is, if one's on the screen, and how to get back there. */
    const where = () => (live?.box.isConnected ? { key: live.key, ...live.view.where() } : null);
    const back = (spot) => spot && live?.key === spot.key && live.box.isConnected && live.view.back(spot);

    return { panel, where, back, settle: () => live?.box.isConnected && live.view.finish(), gather, beside, context, reset: () => { live = null; books.clear(); } };
  }

  globalThis.createSheets = createSheets;
}
