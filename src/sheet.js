// A spreadsheet inside the game: tabs, a formula line, copying and filling, undo. It draws a
// workbook (see workbooks.js and finbooks.js) with whatever the player has typed over it, and
// keeps only what they typed. formula.js does the arithmetic. Tabs marked `locked` can be
// read, pointed at in a formula and copied from, but not changed.
{
  const { typed, address, shift, quote, isBad } = formulaParts;
  const TALL = 27; // pixels in a row
  const MANY = 140; // more rows than this, and only those in view are drawn
  const group = (v, places) => Math.abs(v).toLocaleString("en-US", { minimumFractionDigits: places, maximumFractionDigits: places });

  /** A value as the cell shows it. `text` is what was typed, since "8%" should stay a percentage. */
  function display(v, s = "plain", text = "") {
    if (v === null || v === undefined) return "";
    if (isBad(v)) return v.error;
    if (typeof v !== "number") return typeof v === "boolean" ? String(v).toUpperCase() : v;
    if (/share/i.test(s) || /%$/.test(String(text).trim())) return `${(v * 100).toFixed(Math.abs(v * 1000 - Math.round(v * 1000)) > 1e-6 ? 2 : 1)}%`;
    if (["ratio", "inputDecimal"].includes(s)) return v.toFixed(2);
    const whole = Math.abs(v - Math.round(v)) < 1e-6;
    const places = whole || Math.abs(v) >= (s === "plain" ? 1e5 : 100) ? 0 : Math.abs(v) >= 1 ? (s === "plain" ? 2 : 1) : 3;
    const out = `${/usd|^input$/.test(s) ? "$" : ""}${s === "plain" && whole && Math.abs(v) < 10000 ? Math.abs(Math.round(v)) : group(v, places)}`;
    return v < 0 ? (s === "plain" ? `-${out}` : `(${out})`) : out;
  }

  /**
   * `edits` is changed in place: { "Forecast!B5": "=B4+1" }. `onChange(keys)` hears about it.
   * With `still`, nothing can be changed at all.
   */
  function createSheetView({ book, edits, known = {}, still = false, onChange = () => {} }) {
    let sheet = book.sheets.find((s) => s.name === book.hand) ?? book.sheets[0];
    let calc = createCalc(book.sheets, edits, known);
    let [at, from] = [{ row: 0, col: 0 }, { row: 0, col: 0 }]; // where the box is, and where a stretch of cells began
    let editing = false;
    let pointed = null; // where in the formula a cell was last pointed at
    let home = null; // the tab and the cell being written, while another tab is being looked at
    let held = null; // what was copied here, formulas and all
    const past = [];
    const places = new Map();

    const where = make("output", { className: "sheet-at" });
    const line = make("input", { type: "text", className: "sheet-line", autocomplete: "off", spellcheck: false, "aria-label": "What's in this cell. Begin with = for a formula" });
    const body = make("div", { className: "sheet-body", tabIndex: 0, role: "grid", "aria-label": "Spreadsheet. Arrows move, typing writes, Enter keeps it" });
    const tabs = make("div", { className: "sheet-tabs", role: "group", "aria-label": "Tabs" });
    const tally = make("small", { className: "sheet-tally", role: "status" });
    const locked = (s = sheet) => still || Boolean(s.locked);
    const key = (row, col, s = sheet) => `${s.name}!${address(row, col)}`;
    const cellAt = (row, col) => sheet.rows[row]?.[col] ?? null;
    const styleAt = (row, col) => { const c = cellAt(row, col); return (typeof c === "object" && c?.s) || "plain"; };
    const rawAt = (row, col, s = sheet) => { const v = calc.raw(s.name, row, col); return v === null || v === undefined ? "" : String(v); };
    const extent = () => { const [rows, cols] = calc.size(sheet.name); return locked() ? [rows, cols] : [rows + 12, Math.max(cols, sheet.widths?.length ?? 0, sheet.name === "My working" ? 10 : 0)]; };
    const box = () => ({ top: Math.min(at.row, from.row), low: Math.max(at.row, from.row), left: Math.min(at.col, from.col), right: Math.max(at.col, from.col) });

    // ---- drawing

    let drawn = [0, 0];
    function cellNode(row, col, frozen) {
      const v = calc.value(sheet.name, row, col);
      const s = styleAt(row, col);
      const text = rawAt(row, col);
      const words = display(v, s, text);
      const node = make("td", { className: `${s}${typeof v === "number" ? " figure" : ""}${isBad(v) ? " bad" : ""}${frozen ? " pinned" : ""}${/title|note/.test(s) ? " spill" : ""}` }, words);
      node.dataset.at = `${row},${col}`;
      if (typeof v === "string" && words.length > 24) node.title = words;
      return node;
    }
    function row(r, cols, top = null) {
      const pin = sheet.freeze?.[1] ? 1 : 0;
      const tr = make("tr", {}, make("th", { className: "n" }, String(r + 1)), Array.from({ length: cols }, (_, c) => cellNode(r, c, c < pin)));
      if (top !== null) {
        tr.className = "stuck";
        for (const td of tr.children) td.style.top = `${top}px`;
      }
      return tr;
    }
    function draw() {
      const [rows, cols] = extent();
      const wide = Array.from({ length: cols }, (_, c) => Math.max(64, Math.round((sheet.widths?.[c] ?? 13) * 8.4)));
      const big = rows > MANY;
      const stuck = Math.min(sheet.freeze?.[0] ?? 0, rows);
      const first = big ? Math.max(stuck, Math.floor(body.scrollTop / TALL) - 8) : stuck;
      const last = big ? Math.min(rows, first + Math.ceil((body.clientHeight || 420) / TALL) + 24) : rows;
      drawn = [first, last];
      const blank = (n) => (n > 0 ? make("tr", { className: "gap" }, make("td", { colSpan: cols + 1, style: `height:${n * TALL}px` })) : null);
      body.replaceChildren(make("table", { className: big ? "even" : "", style: `width:${wide.reduce((a, b) => a + b, 44)}px` }, make("colgroup", {}, make("col", { style: "width:44px" }), wide.map((w) => make("col", { style: `width:${w}px` }))),
        make("thead", {}, make("tr", {}, make("th", {}, ""), Array.from({ length: cols }, (_, c) => make("th", {}, columnName(c))))),
        make("tbody", {}, Array.from({ length: stuck }, (_, r) => row(r, cols, big ? 25 + r * TALL : null)), blank(first - stuck), Array.from({ length: last - first }, (_, k) => row(first + k, cols)), blank(rows - last))));
      mark();
    }
    const nodeAt = (r, c) => body.querySelector(`td[data-at="${r},${c}"]`);
    function mark() {
      for (const node of body.querySelectorAll(".on, .in, .writing")) node.classList.remove("on", "in", "writing");
      const b = box();
      if (b.top !== b.low || b.left !== b.right) for (let r = Math.max(b.top, drawn[0] - 5); r <= Math.min(b.low, drawn[1]); r++) for (let c = b.left; c <= b.right; c++) nodeAt(r, c)?.classList.add("in");
      nodeAt(at.row, at.col)?.classList.add("on");
      where.textContent = b.top === b.low && b.left === b.right ? address(at.row, at.col) : `${address(b.top, b.left)}:${address(b.low, b.right)}`;
      if (!editing) {
        line.value = rawAt(at.row, at.col);
        line.readOnly = locked();
      }
      const numbers = [];
      let count = 0;
      for (let r = b.top; r <= b.low; r++) for (let c = b.left; c <= b.right; c++) {
        const v = calc.value(sheet.name, r, c);
        if (v !== null && v !== "") count++;
        if (typeof v === "number") numbers.push(v);
      }
      const sum = numbers.reduce((x, y) => x + y, 0);
      const v = calc.value(sheet.name, at.row, at.col);
      tally.textContent = numbers.length > 1 ? `Sum ${display(sum, "int")}   Average ${display(sum / numbers.length, "int")}   Count ${count}` : isBad(v) ? WRONG[v.error] ?? "" : "";
    }
    const WRONG = { "#DIV/0!": "Something's being divided by nothing.", "#REF!": "It points at a cell that isn't there, or round in a circle to itself.", "#VALUE!": "There are words where a number should be, or ranges of different sizes.", "#NAME?": "That isn't a function this sheet knows, or some words need quotation marks.", "#ERROR!": "The formula can't be read. Look for a missing bracket or comma.", "#N/A": "It looked, and what it wanted wasn't in the list.", "#NUM!": "There's no such number. IRR, for one, needs money going both ways." };

    function drawTabs() {
      tabs.replaceChildren(...book.sheets.map((s) => make("button", { type: "button", className: s === sheet ? "on" : "", "aria-pressed": String(s === sheet), onmousedown: (e) => e.preventDefault(), onclick: () => turn(s) }, s.name, s.locked ? make("i", { "aria-label": "to read only" }, "\u00b7 read") : null)));
    }
    /** Another tab. In the middle of a formula it's only a look round for something to point at. */
    function turn(s) {
      places.set(sheet.name, { at, from, scroll: [body.scrollLeft, body.scrollTop] });
      if (editing && !home) home = { sheet, at };
      sheet = s;
      const was = places.get(s.name);
      at = was?.at ?? { row: s.freeze?.[0] ?? 0, col: 0 };
      from = was?.from ?? at;
      body.scrollTop = 0;
      draw();
      if (was) [body.scrollLeft, body.scrollTop] = was.scroll;
      drawTabs();
      if (editing) line.focus();
      else body.focus({ preventScroll: true });
    }

    // ---- moving about

    function move(rowBy, colBy, stretch = false) {
      const [rows, cols] = extent();
      at = { row: Math.max(0, Math.min(rows - 1, at.row + rowBy)), col: Math.max(0, Math.min(cols - 1, at.col + colBy)) };
      if (!stretch) from = at;
      show();
    }
    function show() {
      const [rows] = extent();
      const y = at.row * TALL;
      if (rows > MANY && (y < body.scrollTop + TALL * 2 || y > body.scrollTop + body.clientHeight - TALL * 3)) {
        body.scrollTop = Math.max(0, y - body.clientHeight / 2);
        draw();
      } else mark();
      nodeAt(at.row, at.col)?.scrollIntoView({ block: "nearest", inline: "nearest" });
    }

    // ---- writing

    /** Put text in cells: [[key, text]]. Empty text over an empty cell leaves no trace. */
    function put(list, remember = true) {
      const before = list.map(([k]) => [k, edits[k]]);
      for (const [k, text] of list) {
        const cut = k.lastIndexOf("!");
        const s = book.sheets.find((x) => x.name === k.slice(0, cut));
        const p = formulaParts.point(k.slice(cut + 1));
        const own = s.rows[p.row]?.[p.col] ?? null;
        const given = own === null ? "" : typeof own === "object" ? (own.f ? `=${own.f}` : String(own.v ?? "")) : String(own);
        if (text === undefined || text === given) delete edits[k];
        else edits[k] = text;
      }
      if (remember) past.push(before);
      if (past.length > 100) past.shift();
      calc = createCalc(book.sheets, edits, known);
      onChange(list.map(([k]) => k));
      draw();
    }
    function begin(text = null) {
      if (locked()) return;
      editing = true;
      pointed = null;
      if (text !== null) line.value = text;
      line.focus();
      line.setSelectionRange(line.value.length, line.value.length);
      nodeAt(at.row, at.col)?.classList.add("writing");
    }
    function finish(keepIt, down = 0, across = 0) {
      if (!editing) return;
      if (home) {
        sheet = home.sheet;
        at = from = home.at;
        home = null;
        drawTabs();
      }
      const text = line.value.trim();
      editing = false;
      pointed = null;
      if (keepIt && text !== rawAt(at.row, at.col)) put([[key(at.row, at.col), closed(text)]]);
      else draw();
      body.focus({ preventScroll: true });
      move(down, across);
    }
    /** Brackets that were left open are closed, as a real sheet would. */
    function closed(text) {
      if (!text.startsWith("=")) return text;
      const bare = text.replace(/"[^"]*"/g, "").replace(/'[^']*'/g, "");
      return text + ")".repeat(Math.max(0, bare.split("(").length - bare.split(")").length));
    }
    function clear() {
      if (locked()) return;
      const b = box();
      const list = [];
      for (let r = b.top; r <= b.low; r++) for (let c = b.left; c <= b.right; c++) if (rawAt(r, c)) list.push([key(r, c), ""]);
      if (list.length) put(list);
    }
    function undo() {
      const step = past.pop();
      if (step) put(step, false);
    }
    /** The first row of what's chosen goes down the rest of it, or the first column across. */
    function fill(down) {
      if (locked()) return;
      const b = box();
      if (down && b.top === b.low) b.top = Math.max(0, b.top - 1);
      if (!down && b.left === b.right) b.left = Math.max(0, b.left - 1);
      const list = [];
      for (let r = b.top + (down ? 1 : 0); r <= b.low; r++) for (let c = b.left + (down ? 0 : 1); c <= b.right; c++)
        list.push([key(r, c), down ? shift(rawAt(b.top, c), r - b.top, 0) : shift(rawAt(r, b.left), 0, c - b.left)]);
      if (list.length) put(list);
    }

    body.addEventListener("copy", (e) => copy(e));
    body.addEventListener("cut", (e) => { copy(e); clear(); });
    function copy(e) {
      const b = box();
      const span = (get) => Array.from({ length: b.low - b.top + 1 }, (_, r) => Array.from({ length: b.right - b.left + 1 }, (_, c) => get(b.top + r, b.left + c)));
      const text = span((r, c) => { const v = calc.value(sheet.name, r, c); return isBad(v) ? v.error : typeof v === "number" ? String(v) : String(v ?? ""); }).map((l) => l.join("\t")).join("\n");
      held = { text, raw: span((r, c) => rawAt(r, c)), top: b.top, left: b.left };
      e.clipboardData.setData("text/plain", text);
      e.preventDefault();
    }
    body.addEventListener("paste", (e) => {
      e.preventDefault();
      if (locked()) return;
      const text = e.clipboardData.getData("text/plain").replace(/\r/g, "").replace(/\n$/, "");
      if (!text && !held) return;
      const b = box();
      const mine = held && held.text === text;
      const lines = mine ? held.raw : text.split("\n").map((l) => l.split("\t"));
      const list = [];
      // One cell pasted over many goes into each of them.
      const [tall, wide] = [lines.length === 1 ? Math.max(1, b.low - b.top + 1) : lines.length, lines[0].length === 1 ? Math.max(1, b.right - b.left + 1) : lines[0].length];
      for (let r = 0; r < Math.min(tall, 400); r++) for (let c = 0; c < Math.min(wide, 40); c++) {
        const [i, j] = [r % lines.length, c % lines[0].length];
        const it = lines[i][j] ?? "";
        list.push([key(b.top + r, b.left + c), mine ? shift(it, b.top + r - held.top - i, b.left + c - held.left - j) : it.trim()]);
      }
      put(list);
    });

    // ---- the keyboard

    body.addEventListener("keydown", (e) => {
      const arrows = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[e.key];
      const ctrl = e.ctrlKey || e.metaKey;
      if (arrows) {
        const far = ctrl ? 400 : 1;
        move(arrows[0] * far, arrows[1] * far, e.shiftKey);
      } else if (e.key === "Tab") move(0, e.shiftKey ? -1 : 1);
      else if (e.key === "Enter" || e.key === "F2") begin();
      else if (e.key === "Delete" || e.key === "Backspace") clear();
      else if (e.key === "PageDown" || e.key === "PageUp") move(e.key === "PageDown" ? 14 : -14, 0, e.shiftKey);
      else if (e.key === "Home") move(ctrl ? -9999 : 0, -99);
      else if (ctrl && e.key.toLowerCase() === "z") undo();
      else if (ctrl && e.key.toLowerCase() === "d") fill(true);
      else if (ctrl && e.key.toLowerCase() === "r") fill(false);
      else if (ctrl && e.key.toLowerCase() === "a") { const [rows, cols] = calc.size(sheet.name); from = { row: 0, col: 0 }; at = { row: rows - 1, col: cols - 1 }; mark(); }
      else if (!ctrl && !e.altKey && e.key.length === 1) return void begin("");
      else return;
      e.preventDefault();
    });
    line.addEventListener("focus", () => !editing && !locked() && begin());
    line.addEventListener("input", () => (pointed = null));
    line.addEventListener("keydown", (e) => {
      if (e.key === "Enter") finish(true, e.shiftKey ? -1 : 1);
      else if (e.key === "Tab") finish(true, 0, e.shiftKey ? -1 : 1);
      else if (e.key === "Escape" && editing) {
        e.stopPropagation(); // it puts the cell back, and doesn't get up from the desk
        finish(false);
      } else return;
      e.preventDefault();
    });
    line.addEventListener("blur", () => setTimeout(() => editing && document.activeElement !== line && root.isConnected && finish(true)));

    // ---- the mouse

    /** In a formula that's waiting for something, pressing a cell writes its address. */
    const expects = () => editing && line.value.startsWith("=") && (pointed || /[=(,+\-*/^&<>:;]\s*$/.test(line.value.slice(0, line.selectionStart)));
    function pointAt(a, b) {
      const [start, end] = pointed ?? [line.selectionStart, line.selectionEnd];
      const one = `${address(Math.min(a.row, b.row), Math.min(a.col, b.col))}`;
      const two = `${address(Math.max(a.row, b.row), Math.max(a.col, b.col))}`;
      const text = `${home && home.sheet !== sheet ? `${quote(sheet.name)}!` : ""}${one}${one === two ? "" : `:${two}`}`;
      line.value = line.value.slice(0, start) + text + line.value.slice(end);
      pointed = [start, start + text.length];
      line.setSelectionRange(pointed[1], pointed[1]);
    }
    const spot = (e) => { const it = e.target.closest?.("td[data-at]"); if (!it) return null; const [r, c] = it.dataset.at.split(",").map(Number); return { row: r, col: c }; };
    let drag = null;
    body.addEventListener("mousedown", (e) => {
      const to = spot(e);
      if (!to || e.button) return;
      e.preventDefault();
      if (expects()) {
        drag = { kind: "point", from: to };
        return pointAt(to, to);
      }
      if (editing) finish(true);
      body.focus({ preventScroll: true });
      if (!e.shiftKey) from = to;
      at = to;
      drag = { kind: "choose" };
      mark();
    });
    body.addEventListener("mouseover", (e) => {
      if (!drag || !(e.buttons & 1)) return void (drag = null);
      const to = spot(e);
      if (!to) return;
      if (drag.kind === "point") return pointAt(drag.from, to);
      at = to;
      mark();
    });
    body.addEventListener("mouseup", () => (drag = null));
    body.addEventListener("dblclick", (e) => spot(e) && !editing && begin());
    let waiting = 0;
    body.addEventListener("scroll", () => {
      if (extent()[0] <= MANY || waiting) return;
      waiting = requestAnimationFrame(() => {
        waiting = 0;
        const first = Math.floor(body.scrollTop / TALL);
        if (first < drawn[0] + 2 || first + body.clientHeight / TALL > drawn[1] - 2) draw();
      });
    });

    const tool = (label, title, act) => make("button", { type: "button", title, onmousedown: (e) => e.preventDefault(), onclick: () => { if (editing) finish(true); act(); body.focus({ preventScroll: true }); } }, label);
    // Two hours is a long time to look through a letterbox.
    const bigger = tool("Fill the screen", "Esc brings it back", () => swell(!root.classList.contains("large")));
    function swell(on) {
      root.classList.toggle("large", on);
      bigger.textContent = on ? "Back to the page" : "Fill the screen";
      if (extent()[0] > MANY) draw();
    }
    const root = make("div", { className: "sheet" }, make("div", { className: "sheet-top" }, where, line), still ? null : make("div", { className: "sheet-tools" }, tool("Undo", "Ctrl+Z", undo), tool("Copy down", "Ctrl+D. Chosen cells take the formula at the top of them", () => fill(true)), tool("Copy across", "Ctrl+R. Chosen cells take the formula on their left", () => fill(false)), bigger, tally), body, tabs);
    drawTabs();
    root.addEventListener("keydown", (e) => {
      if (e.key !== "Escape" || !root.classList.contains("large")) return;
      e.stopPropagation(); // out of the large view, and not out of the chair
      swell(false);
    });
    const first = sheet.rows.findIndex((cells) => cells?.some((c) => /^input/.test(c?.s ?? "")));
    at = from = first < 0 ? { row: Math.min((sheet.freeze?.[0] ?? 0) + 1, 4), col: 0 } : { row: first, col: sheet.rows[first].findIndex((c) => /^input/.test(c?.s ?? "")) };
    draw();
    return {
      node: root, finish: () => finish(true),
      /** The sheet and the cell the player is in, with whatever is half typed there; and back again. */
      where: () => ({ tab: (home?.sheet ?? sheet).name, row: (home?.at ?? at).row, col: (home?.at ?? at).col, text: editing ? line.value : null }),
      back({ tab, row, col, text }) {
        sheet = book.sheets.find((s) => s.name === tab) ?? sheet;
        at = from = { row, col };
        draw();
        body.focus({ preventScroll: true });
        if (typeof text === "string") begin(text);
      },
      /** Something changed the cells from outside, such as Google. */
      refresh() { calc = createCalc(book.sheets, edits, known); draw(); },
      calc: () => calc,
    };
  }

  /**
   * What Google has, turned into what was typed over the workbook. Changes `edits` in place and
   * says how many cells differ from before.
   */
  function takeIn(book, edits, known, tabs) {
    let changed = 0;
    const plain = createCalc(book.sheets);
    const same = (a, b) => (typeof a === "string" && a.startsWith("=") ? String(b).replace(/\s/g, "").toUpperCase() === a.replace(/\s/g, "").toUpperCase() : a === b || (typeof a === "number" && typeof b === "number" && Math.abs(a - b) <= Math.abs(b) * 1e-9));
    for (const sheet of book.sheets) {
      const rows = tabs[sheet.name];
      if (!rows || sheet.locked) continue;
      const deep = Math.max(rows.length, ...Object.keys(edits).filter((k) => k.startsWith(`${sheet.name}!`)).map((k) => formulaParts.point(k.slice(sheet.name.length + 1)).row + 1), sheet.rows.length);
      for (let r = 0; r < deep; r++) for (let c = 0; c < 26; c++) {
        const there = rows[r]?.[c]?.text ?? null;
        const k = `${sheet.name}!${address(r, c)}`;
        const own = plain.raw(sheet.name, r, c);
        const mine = edits[k] !== undefined ? (edits[k].startsWith("=") ? edits[k] : typed(edits[k])) : own === "" ? null : own;
        if (same(there, mine) || (there === null && mine === "")) continue;
        changed++;
        if (same(there, own === "" ? null : own)) delete edits[k];
        else edits[k] = there === null ? "" : String(there);
        if (typeof there === "string" && there.startsWith("=") && rows[r][c].shown !== null) known[k] = rows[r][c].shown;
        else delete known[k];
      }
    }
    return changed;
  }

  Object.assign(globalThis, { createSheetView, takeIn, sheetCell: display });
}
