// For the spreadsheets of years two to five. In finbooks.js each sheet says separately how it
// looks, how it's solved and how it's checked. Here a cell carries all three: it's laid out with
// the CFO's own formula in it, so there is one description, and it can't disagree with itself.
//
//   makeBook({ name, title(x), hand: "Model", also: { F: "What we know" }, roll, pages(x, who), parts(x), extra })
//
// pages() returns the tabs, made with sheet(). A formula names rows and not cell numbers:
//   {rate}        the row called "rate", in the same column
//   {rate:B}      that row, column B, pinned
//   {rate:-1}     that row, one column to the left
//   {a..z}        from row a to row z in this column; {a..z:B} in column B
//   {rate:C>F}    that row, from column C to column F
//   {F!rate:B}    the same on another tab, by the letter given in `also`
{
  const L = columnName;
  const total = (list) => list.reduce((a, b) => a + b, 0);
  const words = (cell) => String(cell?.v ?? "").trim();
  const num = (cell) => (typeof cell?.v === "number" ? cell.v : null);
  const part = (label, score, note, where = null) => ({ kind: "check", label, score: Math.max(0, Math.min(1, score)), note, where });
  const SCRATCH = { name: "My working", widths: [30, 14, 14, 14, 14, 14, 14, 14], freeze: [0, 0], rows: [[{ v: "Yours. Nobody marks this tab, and nobody laughs at it.", s: "note" }]] };

  // What the player fills in: `f` is what the CFO would put there.
  const I = (f, s = "inputInt", more = {}) => ({ ask: true, f: String(f), s, ...more });
  /** Something to decide. `fine(value, x)` says if it's a sensible answer, and what follows is worked out from theirs. */
  const own = (f, s, fine = () => true) => I(f, s, { fine });
  /** Words. `test` is how many of them there must be, or what they have to say. */
  const say = (f, test = 4) => I(f, "inputText", { test });
  /** A figure that's given, and may be changed to see what follows. */
  const given = (v, s = "inputInt") => ({ v, s, given: true });
  const c = (v, s = "int") => ({ v: v ?? null, s });
  /** The same formula along a row. */
  const across = (n, f, s) => Array.from({ length: n }, (_, k) => { const made = typeof f === "function" ? f(k) : f; return made && typeof made === "object" ? made : made === null ? null : I(made, s); });

  function sheet(name, widths, freeze = [0, 0], locked = false) {
    const rows = [];
    const at = {};
    const marks = []; // { row, col, key, group, cell }
    let group = null;
    const self = {
      name, widths, freeze, locked, rows, at, marks,
      title: (v) => self.row([{ v, s: "title" }]), note: (v) => self.row([{ v, s: "note" }]), text: (v) => self.row([{ v, s: "wrap" }]), gap: () => self.row([null]),
      head: (...names) => self.row(names.map((v) => ({ v, s: "head" }))), label: (v, ...rest) => self.row([{ v, s: "label" }, ...rest]),
      group(id) { group = id; return self; },
      row(cells, key = null) {
        if (key) at[key] = rows.length + 1;
        rows.push(cells.map((cell, col) => {
          if (cell?.ask || cell?.given) marks.push({ row: rows.length, col, key, group, cell });
          return cell?.ask ? { v: null, s: cell.s } : cell?.given ? { v: cell.v, s: cell.s } : cell;
        }));
        return self;
      },
      /** A named line: label first, then its cells. `!` in front of the label makes it bold. */
      line: (label, key, cells) => self.row([label.startsWith("!") ? { v: label.slice(1), s: "label" } : label, ...cells], key),
    };
    return self;
  }

  function resolve(f, page, byName, col) {
    return f.replace(/\{(?:(\w)!)?([\w-]+)(?:\.\.([\w-]+))?(?::(?:([A-Z])(?:>([A-Z]))?|(-?\d+)))?\}/g, (all, other, a, b, from, to, by) => {
      const there = other ? byName(other) : page;
      const row = (key) => { if (!there.at[key]) throw new Error(`no row "${key}" on ${there.name}`); return there.at[key]; };
      const pre = other ? `${formulaParts.quote(there.name)}!` : "";
      const cell = (c, r) => (from ? `$${c}$${r}` : `${c}${r}`);
      const here = from ?? L(col + Number(by ?? 0));
      const end = to ? cell(to, row(b ?? a)) : b ? cell(here, row(b)) : null;
      return `${pre}${cell(here, row(a))}${end ? `:${end}` : ""}`;
    });
  }

  const ROOM = { inputShare: 0.0006, inputDecimal: 0.02, inputNumber: 0.5, input: 2, inputInt: 1 };
  function close(cell, want, s) {
    const v = num(cell);
    if (v === null || want === null) return false;
    const near = (w, least) => Math.abs(v - w) <= Math.max(Math.abs(w) * 0.01, least);
    return near(want, ROOM[s] ?? 1) || (s === "inputShare" && Math.abs(want) > 0.002 && near(want * 100, 0.06));
  }

  function makeBook(spec) {
    const cache = new WeakMap();
    function made(x, who = {}) {
      const kept = cache.get(x);
      if (kept && !who.coo) return kept;
      const pages = spec.pages(x, who);
      const byName = (letter) => pages.find((p) => p.name === spec.also?.[letter]) ?? pages[0];
      const page = pages[0];
      const marks = page.marks.map((m) => ({ ...m, ref: `${page.name}!${L(m.col)}${m.row + 1}`, f: m.cell.ask ? resolve(m.cell.f, page, byName, m.col) : String(m.cell.v) }));
      const solved = Object.fromEntries(marks.filter((m) => m.cell.ask).map((m) => [m.ref, m.f]));
      const book = { title: spec.title(x), hand: page.name, sheets: [...pages.map(({ name, widths, freeze, locked, rows }) => ({ name, widths, freeze, rows, ...(locked ? { locked } : {}) })), SCRATCH] };
      const out = { book, marks, solved, page, pages };
      cache.set(x, out);
      return out;
    }
    const fetch = (x) => cache.get(x) ?? made(x);

    return {
      name: spec.name, roll: spec.roll ?? (() => ({})), made,
      layout: (x) => fetch(x).page,
      book: (x, who) => made(x, who).book,
      solve: (x) => fetch(x).solved,
      check(grid, x, paper) {
        const { book, marks, solved, page } = fetch(x);
        // Rows are found by their labels, because somebody may have put a line in.
        const label = (row) => words(row?.[0]).toLowerCase();
        const seen = {};
        let shift = 0;
        const rowAt = page.rows.map((row, r) => {
          const text = String(row[0]?.v ?? row[0] ?? "").trim().toLowerCase();
          if (!text) return r + shift;
          seen[text] = (seen[text] ?? 0) + 1;
          let k = 0;
          const to = grid.findIndex((g) => label(g) === text && ++k === seen[text]);
          if (to < 0) return null;
          shift = to - r;
          return to;
        });
        const need = marks.filter((m) => m.cell.ask);
        if (need.filter((m) => rowAt[m.row] === null).length > need.length / 3) return [part("The layout", 0, "I couldn't find my way round it. Keep the labels down the side where they were.")];
        const cell = (m) => (rowAt[m.row] === null ? undefined : grid[rowAt[m.row]]?.[m.col]);
        const moved = marks.some((m) => rowAt[m.row] !== m.row);
        // The right answers, given whatever the player was free to choose.
        const chosen = {};
        for (const m of marks) if (m.cell.fine || m.cell.given) { const v = cell(m)?.v; if (v !== null && v !== undefined && v !== "") chosen[m.ref] = String(v); }
        const want = createCalc(book.sheets, { ...solved, ...chosen }).grid(book.hand);
        const target = (m) => want[m.row]?.[m.col]?.v ?? null;
        const x2 = { ...x, want, at: page.at };
        const judged = need.map((m) => {
          const mine = cell(m);
          const empty = mine?.v === null || mine?.v === undefined || mine?.v === "";
          if (m.cell.test !== undefined) return { m, score: empty ? 0 : m.cell.test instanceof RegExp ? Number(m.cell.test.test(words(mine))) : Number(words(mine).split(/\s+/).length >= m.cell.test), empty };
          if (m.cell.fine) return { m, score: num(mine) !== null && m.cell.fine(num(mine), x2) ? 1 : 0, empty };
          const w = target(m);
          if (typeof w === "string") return { m, score: words(mine).toLowerCase() === w.toLowerCase() ? 1 : 0, empty };
          if (empty) return { m, score: 0, empty, nought: w === 0 };
          if (close(mine, w, m.cell.s)) return { m, score: 1, empty };
          // Wrong, but does it follow from an earlier slip? Most of the point is still earned.
          if (!moved && paper?.live && num(mine) !== null) {
            const again = paper.live({ [m.ref]: m.f })[m.row]?.[m.col];
            if (num(again) !== null && close(mine, num(again), m.cell.s) && num(again) !== 0) return { m, score: 0.7, empty, carried: true };
          }
          return { m, score: 0, empty, flipped: num(mine) !== null && w && close(mine, -w, m.cell.s) };
        });
        const name = (m) => String(page.rows[m.row][0]?.v ?? page.rows[m.row][0] ?? "").replace(/^!/, "").trim() || page.rows[m.row].map((v) => v?.v ?? v).find((v) => typeof v === "string") || "one line";
        const parts = spec.parts(x).map(([id, title, good, off, where]) => {
          const mine = judged.filter((j) => j.m.group === id);
          // A blank where the answer is nothing costs nothing, once there's something round it.
          const some = mine.some((j) => !j.empty);
          const counted = mine.filter((j) => !(j.nought && some));
          const score = total(counted.map((j) => j.score)) / (counted.length || 1);
          const wrong = [...new Set(counted.filter((j) => j.score < 0.7).map((j) => name(j.m)))];
          const list = wrong.slice(0, 3).map((t) => `"${t}"`).join(", ");
          const note = score > 0.99 ? good : !some ? `There's nothing in it yet. ${off}` : !wrong.length ? `This part follows properly from an earlier slip. Mend that one and it all comes right. ${off}`
            : `${counted.some((j) => j.flipped) ? "A sign is the wrong way round somewhere. " : ""}Look at ${list}${wrong.length > 3 ? ` and ${wrong.length - 3} more` : ""}. ${off}`;
          return part(title, score, note, `${book.hand}, ${where ?? title}`);
        });
        if (spec.extra) parts.push(...spec.extra({ grid, x: x2, paper, value: (key, col = 1) => num(grid[rowAt[page.at[key] - 1] ?? -1]?.[col]), said: (key, col = 1) => words(grid[rowAt[page.at[key] - 1] ?? -1]?.[col]), want: (key, col = 1) => want[page.at[key] - 1][col].v, page, moved, solved, book }));
        // Is it alive? Whatever the CFO would have a formula in ought to have one.
        const live = judged.filter((j) => j.m.f.startsWith("=") && !j.m.cell.fine && j.m.cell.test === undefined && /[A-Z]\$?\d/.test(j.m.f));
        const filled = live.filter((j) => !j.empty);
        const share = filled.filter((j) => cell(j.m)?.f).length / (filled.length || 1);
        parts.push(part("I can change a number and watch the rest move", filled.length < live.length * 0.3 ? 0 : share / 0.7, share >= 0.7 ? "Formulas throughout. Good." : filled.length ? "Too much of it is typed in by hand. When one figure changes, somebody will have to do it all again, and it'll be you." : "There's nothing in it yet."));
        return parts;
      },
    };
  }

  globalThis.bookParts = { makeBook, sheet, I, own, say, given, c, across, part, total, num, words };
}
