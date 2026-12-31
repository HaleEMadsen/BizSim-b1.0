// Files: the workbooks and reports the company keeps, everything the player has made, and
// the way from one to the other. With Google, a button puts a real copy in the player's
// Drive, and the CEO reads that file when it's handed in. Without, the same pages open here.
{
  const MOST = 300; // rows of a tab to draw at once
  const NAMES = { finance: "Finance pack", customers: "Customer workbook", budget: "Budget draft", cash: "Cash forecast" };
  const ABOUT = {
    finance: "Every closed quarter since a year before you came: statements, every account by month, headcount.",
    customers: "Revenue by month, the larger customers one by one, the funnel and support.",
  };

  /** How a cell looks. */
  function shown(cell) {
    const { v, s = "plain" } = cell !== null && typeof cell === "object" ? cell : { v: cell };
    if (v === null || v === undefined || v === "") return "";
    if (typeof v !== "number") return String(v);
    if (/share/i.test(s)) return percent(v, 1);
    if (s === "ratio") return v.toFixed(1);
    if (s === "plain") return String(v);
    const text = `${/usd|^input$/.test(s) ? "$" : ""}${Math.round(Math.abs(v)).toLocaleString("en-US")}`;
    return v < 0 ? `(${text})` : text;
  }
  const number = (cell) => (typeof cell === "number" ? cell : typeof cell?.v === "number" ? cell.v : null);

  /** A tab as text that a spreadsheet will take when it's pasted. */
  const asTsv = (sheet) => sheet.rows.map((row) => row.map((c) => String((typeof c === "object" ? c?.v : c) ?? "").replace(/[\t\n]/g, " ")).join("\t")).join("\n");
  /** What was pasted, as the same grid a Google sheet gives. */
  const asGrid = (text) => String(text).split(/\r?\n/).map((line) => line.split("\t").map((t) => cellOf(t)));

  /** A grid as text for whoever marks it: what each cell shows, and any formula behind it. */
  function gridText(grid, most = 7000) {
    const lines = grid.map((row, n) => {
      const cells = row.map((c, k) => (c.t ? `${columnName(k)}: ${c.t}${c.f ? ` {${c.f}}` : ""}` : "")).filter(Boolean);
      return cells.length ? `${n + 1}. ${cells.join(" | ")}` : "";
    }).filter(Boolean).join("\n");
    return lines.length > most ? `${lines.slice(0, most)}\n(cut short here)` : lines;
  }

  /** `run()` is the game in play, `show(app, item)` turns the computer's page, `keep` saves. */
  function createFiles({ run, show, keep, google = createGoogle() }) {
    let online = false;
    let asked = false;
    /** Look once whether Google can be reached, and draw the page again if so. */
    function look(again) {
      if (asked) return;
      asked = true;
      google.ready().then((yes) => {
        online = yes;
        if (yes) again();
      });
    }
    const made = () => (run().state.files ??= []);
    const link = (file, words = `Open in Google ${file.kind === "doc" ? "Docs" : "Sheets"}`) => make("a", { className: "out", href: file.url, target: "_blank", rel: "noopener" }, words);

    // ---- what there is

    /** An item is "finance", "customers", "report:4:cfo", or one of these with "@" and an assignment. */
    function find(item) {
      const [what, key] = item.split("@");
      const papers = key ? run().task(key).x.papers : run().papers();
      const [kind, n, dept] = what.split(":");
      if (kind === "report") {
        const page = run().reportOf(Number(n), dept);
        return { item, kind: "doc", mark: what, page, title: page.title };
      }
      const book = WORKBOOKS[kind](papers, run().who());
      const at = kind === "customers" ? papers.month : papers.closed;
      return { item, kind: "sheet", mark: `${kind}:${at}`, book, title: book.title };
    }

    /** A button that makes the Google copy, and becomes a link to it. */
    function copy(thing, { words = null, then = () => {} } = {}) {
      const box = make("span", { className: "copy" });
      const has = thing.mark && made().find((f) => f.mark === thing.mark);
      if (has) {
        box.append(link(has));
        return box;
      }
      if (!online) return box;
      const doc = thing.kind === "doc";
      const button = make("button", {
        type: "button", async onclick() {
          button.disabled = true;
          button.textContent = "Making it";
          box.querySelector("small")?.remove();
          const mine = run();
          try {
            const file = { ...(await (doc ? google.doc(thing.page) : google.sheet(thing.book))), mark: thing.mark ?? null, m: mine.state.month, tab: doc ? null : thing.book.hand ?? "My working" };
            if (mine !== run()) return;
            made().push(file);
            keep();
            box.replaceChildren(link(file));
            then(file);
          } catch (error) {
            button.disabled = false;
            button.textContent = label;
            box.append(make("small", { className: "alert" }, error.message));
          }
        },
      }, words ?? (doc ? "Copy to Google Docs" : "Copy to Google Sheets"));
      const label = button.textContent;
      box.append(button);
      return box;
    }

    /** The same workbook as an Excel file, for a game that can't reach Google. */
    const download = (book) => make("button", {
      type: "button", async onclick() {
        const href = URL.createObjectURL(new Blob([await excel(book)], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }));
        make("a", { href, download: `${book.title}.xlsx` }).click();
        setTimeout(() => URL.revokeObjectURL(href), 5000);
      },
    }, "Save as an Excel file");

    // ---- the app

    function page(item, put, heading) {
      look(() => show("files", item));
      if (item) return put(...opened(item));
      const r = run();
      const row = (thing, about) => make("li", {}, make("div", {}, make("button", { type: "button", className: "link", onclick: () => show("files", thing.item) }, thing.title), make("small", {}, about)), copy(thing));
      put(...heading("Files", online ? "Copy anything to your own Google Drive and work on it there. It all goes in one folder, BizSim Game Files. The company's originals stay as they are." : "Everything the company has written down, back to a year before you came."));
      put(make("h3", {}, "Data"), make("ul", { className: "file-list" }, ["finance", "customers"].map((kind) => row(find(kind), ABOUT[kind]))));
      const closed = r.papers().closed;
      const reports = [];
      for (let n = closed; n > 0; n--) for (const dept of reportWriters(n)) reports.push(`report:${n}:${dept}`);
      put(make("h3", {}, "Reports"), reports.length ? make("ul", { className: "file-list" }, reports.map((name) => {
        const thing = find(name);
        return row(thing, `By ${thing.page.blocks.at(-1)}`);
      })) : make("p", {}, "The heads of department write one when a quarter closes. None has since you came."));
      put(make("h3", {}, "Yours"), mine(r));
    }

    function mine(r) {
      const list = made().slice().reverse();
      const name = make("input", { type: "text", maxLength: 60, placeholder: "What to call it", "aria-label": "What to call the new file" });
      const fresh = (kind) => {
        const holder = make("span", {});
        const button = copy(kind === "doc" ? { kind, get page() { return { title: name.value.trim() || `Notes ${r.ledger.nameOf(r.state.month)}`, blocks: [" "] }; } }
          : { kind, get book() { return { title: name.value.trim() || `Workings ${r.ledger.nameOf(r.state.month)}`, hand: "Sheet1", sheets: [{ name: "Sheet1", rows: [[null]], widths: [20], freeze: [0, 0] }] }; } },
        { words: kind === "doc" ? "New document" : "New spreadsheet", then: () => show("files") });
        holder.append(button);
        return holder;
      };
      return make("div", {},
        online ? make("div", { className: "row" }, name, fresh("sheet"), fresh("doc")) : make("p", { className: "note" }, "In the version on claude.ai, with Google Drive and Google Sheets connected, you can make real spreadsheets and documents here and hand them in."),
        list.length ? make("ul", { className: "file-list" }, list.map((f) => make("li", {}, make("div", {}, make("b", {}, f.title), make("small", {}, `${f.kind === "doc" ? "Document" : "Spreadsheet"}, ${r.ledger.nameOf(f.m)}`)), link(f)))) : online ? make("p", {}, "Nothing yet.") : null);
    }

    /** One file, read here. */
    function opened(item) {
      const thing = find(item);
      const key = item.split("@")[1];
      const back = make("button", { type: "button", className: "link", onclick: () => (key ? show("work", key) : show("files")) }, key ? "← Back to the assignment" : "← All files");
      const top = [back, make("header", { className: "named" }, make("h2", {}, thing.title), copy(thing), thing.kind === "sheet" && !online ? download(thing.book) : "")];
      if (thing.kind === "doc") return [...top, make("article", { className: "letter" }, thing.page.blocks.map((b) => (b.h ? make("h3", {}, b.h) : b.table ? dataTable(b.table) : make("p", {}, b))))];
      return [...top, viewer(thing.book)];
    }

    /** A workbook with its tabs. The search box also adds up what it finds. */
    function viewer(book) {
      const tabs = make("div", { className: "folders", role: "group", "aria-label": "Tabs" });
      const body = make("div", { className: "tab" });
      const sheets = book.sheets.filter((s) => s.name !== "My working");
      const turn = (sheet) => {
        for (const b of tabs.children) {
          b.className = b.textContent === sheet.name ? "on" : "";
          b.setAttribute("aria-pressed", String(b.textContent === sheet.name));
        }
        if (sheet.name === "Read me") return body.replaceChildren(...sheet.rows.flat().filter(Boolean).slice(1).map((c) => make("p", {}, c.v)));
        const at = sheet.rows.findIndex((row) => row.length > 2 && row.some((c) => c?.s === "head"));
        const heads = sheet.rows[at].map(shown);
        const lines = sheet.rows.slice(at + 1).map((row) => heads.map((_, n) => row[n] ?? null));
        const list = make("div", {});
        const tally = make("p", { className: "note", role: "status" });
        const fill = (text) => {
          const words = text.toLowerCase().split(/\s+/).filter(Boolean);
          const hits = lines.filter((row) => {
            const all = row.map(shown).join(" ").toLowerCase();
            return words.every((w) => all.includes(w));
          });
          // Adding up makes sense down a list, and not down a page of statements.
          const sums = at || sheet.name === "Headcount" || !words.length ? [] : heads.map((name, n) => [name, hits.reduce((a, row) => a + (number(row[n]) ?? 0), 0), hits.some((row) => /usd|int/.test(row[n]?.s ?? ""))]).filter(([, , ok]) => ok);
          tally.textContent = `${hits.length} ${hits.length === 1 ? "line" : "lines"}${hits.length > MOST ? `, the first ${MOST} shown` : ""}.${sums.length ? ` Added up: ${sums.map(([name, v]) => `${name} ${Math.round(v).toLocaleString("en-US")}`).join(", ")}.` : ""}`;
          list.replaceChildren(dataTable([heads, ...hits.slice(0, MOST).map((row) => row.map(shown))], { className: "wide" }));
        };
        const copied = make("button", {
          type: "button", async onclick() {
            try {
              await navigator.clipboard.writeText(asTsv(sheet));
              copied.textContent = "Copied. Paste it into any spreadsheet";
            } catch {
              copied.textContent = "The browser wouldn't allow it";
            }
          },
        }, "Copy this tab");
        body.replaceChildren(make("div", { className: "row finding" }, make("input", { type: "search", placeholder: "Find, e.g. Y1 Q2 hosting", "aria-label": "Find in this tab", oninput: (e) => fill(e.target.value) }), copied), tally, list);
        fill("");
      };
      tabs.append(...sheets.map((sheet) => make("button", { type: "button", onclick: () => turn(sheet) }, sheet.name)));
      turn(sheets[1] ?? sheets[0]);
      return make("div", {}, tabs, body);
    }

    // ---- with an assignment

    /** The papers that come with an assignment, and the file it wants back. */
    function panel(key, t, draft, save) {
      look(() => show("work", key));
      const out = [];
      if (t.papers?.length) out.push(make("section", { className: "papers" }, make("h3", {}, "Papers for this"), make("ul", { className: "file-list" }, t.papers.map((name) => {
        const thing = find(`${name}@${key}`);
        return make("li", {}, make("button", { type: "button", className: "link", onclick: () => show("files", thing.item) }, thing.title), copy(thing));
      }))));
      const box = make("section", { className: "papers" });
      const doc = t.make === "doc";
      const attach = (file) => {
        draft.paper = file && { id: file.id, url: file.url, title: file.title, kind: file.kind, tab: file.tab };
        save();
        fill();
      };
      const fill = () => {
        box.replaceChildren();
        if (draft.paper) {
          box.append(make("h3", {}, "Going with it"), make("p", {}, link(draft.paper, draft.paper.title), draft.paper.kind === "sheet" ? `. ${run().boss.first} will read the tab called "${draft.paper.tab}", so keep that name.` : `. ${run().boss.first} will read it as it stands when you hand this in.`), make("button", { type: "button", className: "link", onclick: () => attach(null) }, "Don't send it"));
          return;
        }
        const list = online ? made().filter((f) => !t.make || (f.kind === "doc") === doc).slice().reverse() : [];
        if (t.make) {
          const blank = doc ? { kind: "doc", mark: `doc:${key}`, page: { title: t.title, blocks: ["Write it here."] } } : (() => {
            const book = WORKBOOKS[t.make](t.x.papers, run().who());
            return { kind: "sheet", mark: `${t.make}:${t.x.papers.closed}`, book };
          })();
          const started = made().find((f) => f.mark === blank.mark);
          box.append(make("h3", {}, doc ? "The document" : "The sheet"));
          if (online) box.append(make("p", {}, doc ? "Write it as a Google Doc, or in the box below. Either will do." : `Start the ${NAMES[t.make].toLowerCase()} in Google Sheets, fill in the yellow cells, then come back and hand it in.`), make("div", { className: "row" }, started ? make("button", { type: "button", onclick: () => attach(started) }, "Attach the one you started") : copy(blank, { words: doc ? "Start a Google Doc" : "Start it in Google Sheets", then: attach })));
          else if (!doc) box.append(make("p", {}, "Save the sheet, fill in the yellow cells, then copy every cell of the first tab and paste it below."), make("div", { className: "row" }, download(blank.book)), make("textarea", { rows: 5, maxLength: 9000, value: draft.pasted ?? "", placeholder: "Paste the cells here", "aria-label": "Paste the cells of your sheet", oninput: (e) => { draft.pasted = e.target.value; save(); } }));
          else box.append(make("p", {}, "Write it in the box below."));
        }
        if (list.length) box.append(make("label", { className: "attach" }, make("span", {}, t.make ? "Or send another of your files" : "Send one of your files with it"), make("select", { onchange: (e) => attach(list[Number(e.target.value)]) }, make("option", { value: "", selected: true }, "None"), list.map((f, n) => make("option", { value: n }, f.title)))));
      };
      fill();
      if (box.childNodes.length) out.push(box);
      return out;
    }

    /** What goes with an answer, read now. Rejects, with words for the player, if it can't be. */
    async function gather(t, draft) {
      if (draft.paper) {
        const { id, url, title, kind, tab } = draft.paper;
        if (kind === "doc") return { url, title, kind, text: (await google.readDoc(id)).slice(0, 7000) };
        const grid = await google.readSheet(id, tab);
        return { url, title, kind, grid, text: gridText(grid) };
      }
      if (draft.pasted?.trim()) {
        const grid = asGrid(draft.pasted);
        return { title: NAMES[t.make] ?? "A sheet", kind: "sheet", pasted: true, grid, text: gridText(grid) };
      }
      return null;
    }

    return { page, panel, gather, link };
  }

  Object.assign(globalThis, { createFiles, gridText, asGrid, asTsv, showCell: shown });
}
