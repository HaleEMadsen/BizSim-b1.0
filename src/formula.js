// A small spreadsheet engine: enough of what Google Sheets does for the player to build a
// budget, a forecast or a valuation inside the game. It reads formulas, works them out when
// they're asked for, notices circles, and can move a formula the way copying a cell does.
//
//   const calc = createCalc(book.sheets, edits);   // edits: { "Forecast!B5": "=B4+1" }
//   calc.value("Forecast", 4, 1);                  // rows and columns count from 0
//
// A mistake is a value too: { error: "#DIV/0!" }, and it spreads as it would in a real sheet.
{
  const bad = (error) => ({ error });
  const isBad = (v) => v !== null && typeof v === "object" && "error" in v;
  const TOKEN = /\s*(?:("(?:[^"]|"")*")|((?:'(?:[^']|'')+'|[A-Za-z_][A-Za-z0-9_]*)!)?(\$?[A-Za-z]{1,3}\$?\d+)(?![A-Za-z0-9_(])|((?:'(?:[^']|'')+'|[A-Za-z_][A-Za-z0-9_]*)!)?(\$?[A-Za-z]{1,3}:\$?[A-Za-z]{1,3})(?![A-Za-z0-9_(])|(\d+\.?\d*(?:[eE][+-]?\d+)?|\.\d+)|([A-Za-z_][A-Za-z0-9_.]*)|(<>|<=|>=|[-+*/^&=<>(),;:%]))/y;

  const colOf = (letters) => [...letters.toUpperCase()].reduce((n, c) => n * 26 + c.charCodeAt(0) - 64, 0) - 1;
  const nameOf = (n) => (n > 25 ? nameOf(Math.floor(n / 26) - 1) : "") + String.fromCharCode(65 + (n % 26));
  const unquote = (name) => (name.startsWith("'") ? name.slice(1, -1).replace(/''/g, "'") : name);
  const quote = (name) => (/^[A-Za-z_][A-Za-z0-9_]*$/.test(name) ? name : `'${name.replace(/'/g, "''")}'`);
  const address = (row, col) => `${nameOf(col)}${row + 1}`;
  function point(ref) {
    const [, c$, c, r$, r] = ref.match(/^(\$?)([A-Za-z]+)(\$?)(\d+)$/);
    return { row: Number(r) - 1, col: colOf(c), fixRow: Boolean(r$), fixCol: Boolean(c$) };
  }

  function tokens(text) {
    const out = [];
    TOKEN.lastIndex = 0;
    let at = 0;
    while (at < text.length) {
      if (!text.slice(at).trim()) break;
      TOKEN.lastIndex = at;
      const m = TOKEN.exec(text);
      if (!m) throw new Error("#ERROR!");
      at = TOKEN.lastIndex;
      const [whole, string, sheetA, ref, sheetB, cols, number, word, sign] = m;
      const lead = whole.length - whole.trimStart().length;
      const start = at - whole.length + lead;
      if (string !== undefined) out.push({ t: "text", v: string.slice(1, -1).replace(/""/g, '"'), start, end: at });
      else if (ref) out.push({ t: "ref", sheet: sheetA ? unquote(sheetA.slice(0, -1)) : null, ref, start: start + (sheetA?.length ?? 0), end: at });
      else if (cols) out.push({ t: "cols", sheet: sheetB ? unquote(sheetB.slice(0, -1)) : null, ref: cols, start, end: at });
      else if (number !== undefined) out.push({ t: "num", v: Number(number), start, end: at });
      else if (word) out.push({ t: "word", v: word.toUpperCase(), start, end: at });
      else out.push({ t: sign === ";" ? "," : sign, start, end: at });
    }
    return out;
  }

  /** A formula, without its "=", as a tree. Throws on nonsense. */
  function parse(text) {
    const list = tokens(text);
    let n = 0;
    const peek = (t) => list[n]?.t === t;
    const take = (t) => (peek(t) ? list[n++] : null);
    const need = (t) => take(t) ?? fail();
    const fail = () => {
      throw new Error("#ERROR!");
    };
    const climb = (next, ...signs) => () => {
      let left = next();
      while (signs.includes(list[n]?.t)) left = { op: list[n++].t, a: left, b: next() };
      return left;
    };
    function atom() {
      const it = list[n++];
      if (!it) return fail();
      if (it.t === "num" || it.t === "text") return { v: it.v };
      if (it.t === "(") {
        const inner = compare();
        need(")");
        return inner;
      }
      if (it.t === "cols") {
        const [a, b] = it.ref.replace(/\$/g, "").split(":").map(colOf);
        return { sheet: it.sheet, a: { row: 0, col: Math.min(a, b) }, b: { row: Infinity, col: Math.max(a, b) } };
      }
      if (it.t === "ref") {
        const a = point(it.ref);
        if (!take(":")) return { sheet: it.sheet, a, b: a, one: true };
        const b = point(need("ref").ref);
        return { sheet: it.sheet, a: { row: Math.min(a.row, b.row), col: Math.min(a.col, b.col) }, b: { row: Math.max(a.row, b.row), col: Math.max(a.col, b.col) } };
      }
      if (it.t === "word") {
        if (!peek("(")) return it.v === "TRUE" ? { v: true } : it.v === "FALSE" ? { v: false } : { v: bad("#NAME?") };
        n++;
        const args = [];
        if (!peek(")")) do args.push(peek(",") || peek(")") ? { v: null } : compare()); while (take(","));
        need(")");
        return { call: it.v, args };
      }
      return fail();
    }
    const percent = () => {
      let it = atom();
      while (take("%")) it = { op: "/", a: it, b: { v: 100 } };
      return it;
    };
    const sign = () => (take("-") ? { op: "neg", a: sign() } : take("+") ? sign() : percent());
    const power = () => {
      const left = sign();
      return take("^") ? { op: "^", a: left, b: power() } : left;
    };
    const compare = climb(climb(climb(climb(power, "*", "/"), "+", "-"), "&"), "=", "<>", "<", ">", "<=", ">=");
    const tree = compare();
    if (n < list.length) fail();
    return tree;
  }

  /** What copying a formula `down` and `across` turns it into. */
  function shift(text, down, across) {
    if (!text.startsWith("=")) return text;
    let list;
    try {
      list = tokens(text.slice(1));
    } catch {
      return text;
    }
    let [out, at] = ["=", 0];
    const body = text.slice(1);
    for (const it of list) if (it.t === "ref") {
      const p = point(it.ref);
      const [row, col] = [p.fixRow ? p.row : p.row + down, p.fixCol ? p.col : p.col + across];
      out += body.slice(at, it.start) + (row < 0 || col < 0 ? "#REF!" : `${p.fixCol ? "$" : ""}${nameOf(col)}${p.fixRow ? "$" : ""}${row + 1}`);
      at = it.end;
    }
    return out + body.slice(at);
  }

  /** What somebody typed, as a value: numbers, money, percentages, or the words they are. */
  function typed(text) {
    const t = String(text ?? "").trim();
    if (!t) return null;
    if (/^(true|false)$/i.test(t)) return /^t/i.test(t);
    const plain = t.replace(/[$,\s]/g, "").replace(/[\u2212\u2013]/g, "-");
    const found = plain.match(/^(\()?(-?(?:\d+\.?\d*|\.\d+))(%)?\)?$/);
    return found ? ((found[1] ? -1 : 1) * Number(found[2])) / (found[3] ? 100 : 1) : t;
  }

  const number = (v) => (isBad(v) ? v : v === null || v === "" ? 0 : typeof v === "number" ? v : typeof v === "boolean" ? Number(v) : typeof typed(v) === "number" ? typed(v) : bad("#VALUE!"));
  const truth = (v) => (isBad(v) ? v : typeof v === "string" ? (/^true$/i.test(v) ? true : /^false$|^$/i.test(v) ? false : bad("#VALUE!")) : Boolean(v));
  const flat = (args) => args.flatMap((a) => (a?.cells ? a.cells.flat() : [a]));
  /** The numbers in a list of arguments. Words and blanks inside a range don't count. */
  function numbers(args) {
    const out = [];
    for (const a of args) {
      for (const v of a?.cells ? a.cells.flat() : [a]) {
        if (isBad(v)) return v;
        if (typeof v === "number") out.push(v);
        else if (!a?.cells && v !== null) {
          const x = number(v);
          if (isBad(x)) return x;
          out.push(x);
        }
      }
    }
    return out;
  }
  const over = (work) => (...args) => {
    const list = numbers(args);
    return isBad(list) ? list : work(list);
  };
  /** Two ranges side by side, the one to be explained first, as SLOPE takes them. Only rows with a number in both count. */
  const pairs = (work) => (a, b) => {
    const [ys, xs] = [flat([a]), flat([b])];
    const found = [...ys, ...xs].find(isBad);
    if (found) return found;
    if (ys.length !== xs.length) return bad("#N/A");
    const both = ys.map((y, k) => [xs[k], y]).filter((p) => p.every((v) => typeof v === "number"));
    if (!both.length) return bad("#DIV/0!");
    const [x, y] = [0, 1].map((n) => both.reduce((sum, p) => sum + p[n], 0) / both.length);
    const add = (get) => both.reduce((sum, p) => sum + get(p[0] - x, p[1] - y), 0);
    return work({ x, y, xx: add((u) => u * u), yy: add((u, v) => v * v), xy: add((u, v) => u * v) });
  };
  const plain = (work) => (...args) => {
    const list = args.map((a) => number(one(a)));
    return list.find(isBad) ?? work(...list);
  };
  const one = (a) => (a?.cells ? (a.cells.length === 1 && a.cells[0].length === 1 ? a.cells[0][0] : bad("#VALUE!")) : a);
  const total = (list) => list.reduce((a, b) => a + b, 0);

  /** ">=10", "Cloud*" or 4 as a test. */
  function wanted(rule) {
    const [, sign, rest] = String(rule ?? "").match(/^(<>|<=|>=|=|<|>)?([\s\S]*)$/);
    const value = typed(rest);
    if (sign && sign !== "=" && sign !== "<>") return (v) => typeof v === typeof value && v !== null && compareTwo(sign, v, value);
    const like = typeof value === "string" && /[*?]/.test(value) ? new RegExp(`^${value.replace(/[.+^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*").replace(/\?/g, ".")}$`, "i") : null;
    const same = (v) => (like ? typeof v === "string" && like.test(v) : value === null ? v === null || v === "" : typeof value === "string" ? String(v ?? "").trim().toLowerCase() === value.toLowerCase() : v === value || (typeof v === "string" && typed(v) === value));
    return sign === "<>" ? (v) => !same(v) : same;
  }
  function compareTwo(sign, a, b) {
    const rank = (v) => (typeof v === "number" ? 0 : typeof v === "string" ? 1 : 2);
    if (a === null) a = typeof b === "string" ? "" : typeof b === "boolean" ? false : 0;
    if (b === null) b = typeof a === "string" ? "" : typeof a === "boolean" ? false : 0;
    if (typeof a === "string" && typeof b === "string") [a, b] = [a.toLowerCase(), b.toLowerCase()];
    const way = rank(a) !== rank(b) ? rank(a) - rank(b) : a < b ? -1 : a > b ? 1 : 0;
    return { "=": way === 0, "<>": way !== 0, "<": way < 0, ">": way > 0, "<=": way <= 0, ">=": way >= 0 }[sign];
  }
  /** Which places in a range pass every test. */
  function passing(pairs) {
    const size = (r) => `${r?.cells?.length}x${r?.cells?.[0]?.length}`;
    if (pairs.length % 2 || !pairs.length || pairs.some((p, n) => n % 2 === 0 && (!p?.cells || size(p) !== size(pairs[0])))) return bad("#VALUE!");
    const tests = [];
    for (let n = 0; n < pairs.length; n += 2) {
      const rule = one(pairs[n + 1]);
      if (isBad(rule)) return rule;
      tests.push([pairs[n].cells.flat(), wanted(rule)]);
    }
    return tests[0][0].map((_, k) => k).filter((k) => tests.every(([cells, ok]) => ok(cells[k])));
  }
  function sumWhere(sum, pairs, mean = false) {
    const at = passing(pairs);
    if (isBad(at)) return at;
    if (!sum?.cells || sum.cells.flat().length !== pairs[0].cells.flat().length) return bad("#VALUE!");
    const all = sum.cells.flat();
    const list = numbers([{ cells: [at.map((k) => all[k])] }]);
    return isBad(list) ? list : mean ? (list.length ? total(list) / list.length : bad("#DIV/0!")) : total(list);
  }
  const worth = (rate, flows) => flows.reduce((sum, f, n) => sum + f / (1 + rate) ** n, 0);
  /** The rate at which the flows are worth nothing. */
  function returnOn(flows) {
    if (!flows.some((f) => f > 0) || !flows.some((f) => f < 0)) return bad("#NUM!");
    let before = [-0.95, worth(-0.95, flows)];
    for (let rate = -0.9; rate < 20; rate += rate < 1 ? 0.05 : 0.5) {
      const now = [rate, worth(rate, flows)];
      if (before[1] * now[1] <= 0) {
        let [[a, fa], [b]] = [before, now];
        for (let k = 0; k < 90; k++) {
          const mid = (a + b) / 2;
          const f = worth(mid, flows);
          if (f * fa <= 0) b = mid;
          else [a, fa] = [mid, f];
        }
        return (a + b) / 2;
      }
      before = now;
    }
    return bad("#NUM!");
  }
  const near = (work) => (v, places = 0) => { const by = 10 ** Math.trunc(places); return work(v * by) / by; };
  const half = (v) => Math.sign(v) * Math.floor(Math.abs(v) + 0.5 + 1e-9);
  const middle = (list) => { const s = list.slice().sort((a, b) => a - b); const k = s.length >> 1; return s.length % 2 ? s[k] : (s[k - 1] + s[k]) / 2; };
  const annuity = (rate, n) => (rate ? (1 - (1 + rate) ** -n) / rate : n);
  const seek = (list, key) => list.findIndex((v) => v !== null && typeof v === typeof key && compareTwo("=", v, key));
  /** The last one that isn't more than `key`, in a sorted list. */
  const below = (list, key) => list.reduce((at, v, k) => (v !== null && typeof v === typeof key && compareTwo("<=", v, key) ? k : at), -1);

  const CALLS = {
    SUM: over(total), PRODUCT: over((l) => l.reduce((a, b) => a * b, 1)),
    AVERAGE: over((l) => (l.length ? total(l) / l.length : bad("#DIV/0!"))), MEDIAN: over((l) => (l.length ? middle(l) : bad("#NUM!"))),
    MIN: over((l) => (l.length ? Math.min(...l) : 0)), MAX: over((l) => (l.length ? Math.max(...l) : 0)),
    STDEV: over((l) => (l.length > 1 ? Math.sqrt(total(l.map((v) => (v - total(l) / l.length) ** 2)) / (l.length - 1)) : bad("#DIV/0!"))),
    SLOPE: pairs((c) => (c.xx ? c.xy / c.xx : bad("#DIV/0!"))), INTERCEPT: pairs((c) => (c.xx ? c.y - (c.xy / c.xx) * c.x : bad("#DIV/0!"))), CORREL: pairs((c) => (c.xx && c.yy ? c.xy / Math.sqrt(c.xx * c.yy) : bad("#DIV/0!"))),
    COUNT: (...args) => flat(args).filter((v) => typeof v === "number").length, COUNTA: (...args) => flat(args).filter((v) => v !== null && v !== "").length, COUNTBLANK: (a) => flat([a]).filter((v) => v === null || v === "").length,
    ROUND: plain(near(half)), ROUNDUP: plain(near((v) => Math.sign(v) * Math.ceil(Math.abs(v) - 1e-9))), ROUNDDOWN: plain(near((v) => Math.trunc(v + Math.sign(v) * 1e-9))),
    ABS: plain(Math.abs), INT: plain(Math.floor), SQRT: plain((v) => (v < 0 ? bad("#NUM!") : Math.sqrt(v))), EXP: plain(Math.exp), LN: plain((v) => (v > 0 ? Math.log(v) : bad("#NUM!"))),
    POWER: plain((a, b) => a ** b), MOD: plain((a, b) => (b ? a - b * Math.floor(a / b) : bad("#DIV/0!"))), SIGN: plain(Math.sign),
    CEILING: plain((v, by = 1) => Math.ceil(v / by) * by), FLOOR: plain((v, by = 1) => Math.floor(v / by) * by),
    AND: (...args) => logic(args, (l) => l.every(Boolean)), OR: (...args) => logic(args, (l) => l.some(Boolean)), NOT: (a) => { const v = truth(one(a)); return isBad(v) ? v : !v; },
    SUMIF: (range, rule, sum = range) => sumWhere(sum, [range, rule]), SUMIFS: (sum, ...pairs) => sumWhere(sum, pairs),
    AVERAGEIF: (range, rule, sum = range) => sumWhere(sum, [range, rule], true), AVERAGEIFS: (sum, ...pairs) => sumWhere(sum, pairs, true),
    COUNTIF: (...pairs) => { const at = passing(pairs); return isBad(at) ? at : at.length; }, COUNTIFS: (...pairs) => { const at = passing(pairs); return isBad(at) ? at : at.length; },
    SUMPRODUCT: (...args) => {
      const lists = args.map((a) => flat([a]));
      if (lists.some((l) => l.length !== lists[0].length)) return bad("#VALUE!");
      return lists.flat().find(isBad) ?? total(lists[0].map((_, k) => lists.reduce((p, l) => p * (typeof l[k] === "number" ? l[k] : 0), 1)));
    },
    // As in every spreadsheet, NPV() takes its first flow to be a year away.
    NPV: (rate, ...flows) => { const r = number(one(rate)); const l = numbers(flows); return isBad(r) ? r : isBad(l) ? l : worth(r, [0, ...l]); },
    IRR: (flows) => { const l = numbers([flows]); return isBad(l) ? l : returnOn(l); },
    PV: plain((rate, n, pay, end = 0, start = 0) => -(pay * annuity(rate, n) * (start ? 1 + rate : 1) + end / (1 + rate) ** n)),
    FV: plain((rate, n, pay, now = 0, start = 0) => -(now * (1 + rate) ** n + (rate ? (pay * ((1 + rate) ** n - 1)) / rate : pay * n) * (start ? 1 + rate : 1))),
    PMT: plain((rate, n, now, end = 0) => (n ? -(now + end / (1 + rate) ** n) / annuity(rate, n) : bad("#DIV/0!"))),
    SLN: plain((cost, left, life) => (life ? (cost - left) / life : bad("#DIV/0!"))),
    CHOOSE: (n, ...list) => { const k = number(one(n)); return isBad(k) ? k : k >= 1 && k <= list.length ? one(list[Math.floor(k) - 1]) : bad("#NUM!"); },
    INDEX: (range, row = 1, col = null) => {
      if (!range?.cells) return bad("#VALUE!");
      let [r, c] = [number(one(row)), col === null ? null : number(one(col))];
      if (isBad(r)) return r;
      if (isBad(c)) return c;
      if (c === null) [r, c] = range.cells.length === 1 ? [1, r] : [r, 1];
      return r < 1 || c < 1 || r > range.cells.length || c > range.cells[0].length ? bad("#REF!") : range.cells[r - 1][c - 1];
    },
    MATCH: (key, range, kind = 1) => { const k = one(key); if (isBad(k)) return k; const at = number(one(kind)) === 0 ? seek(flat([range]), k) : below(flat([range]), k); return at < 0 ? bad("#N/A") : at + 1; },
    VLOOKUP: (key, range, col, close = true) => look(one(key), range?.cells?.map((r) => r[0]), (at) => range.cells[at][number(one(col)) - 1], close),
    HLOOKUP: (key, range, row, close = true) => look(one(key), range?.cells?.[0], (at) => range.cells[number(one(row)) - 1]?.[at], close),
    XLOOKUP: (key, from, to, none = bad("#N/A")) => { const at = seek(flat([from]), one(key)); return at < 0 ? one(none) : flat([to])[at] ?? null; },
    CONCATENATE: (...args) => flat(args).find(isBad) ?? flat(args).map(say).join(""), CONCAT: (...args) => CALLS.CONCATENATE(...args), LEN: (a) => say(one(a)).length, TRIM: (a) => say(one(a)).trim(),
    LEFT: (a, n = 1) => say(one(a)).slice(0, one(n)), RIGHT: (a, n = 1) => say(one(a)).slice(-one(n)), UPPER: (a) => say(one(a)).toUpperCase(), LOWER: (a) => say(one(a)).toLowerCase(),
    ISBLANK: (a) => one(a) === null, ISNUMBER: (a) => typeof one(a) === "number", ISERROR: (a) => isBad(one(a)),
  };
  function look(key, list, get, close) {
    if (isBad(key)) return key;
    if (!list) return bad("#VALUE!");
    const at = truth(one(close)) === false ? seek(list, key) : below(list, key);
    if (at < 0) return bad("#N/A");
    const v = get(at);
    return v === undefined ? bad("#REF!") : v;
  }
  function logic(args, work) {
    const list = flat(args).filter((v) => v !== null).map(truth);
    return list.find(isBad) ?? work(list);
  }
  const say = (v) => (v === null ? "" : typeof v === "boolean" ? String(v).toUpperCase() : typeof v === "number" ? String(Math.round(v * 1e10) / 1e10) : String(v));

  /**
   * `sheets` are a workbook's tabs, `edits` what the player typed over them, and `known` the
   * values that Google gave for cells whose formulas are beyond this engine.
   */
  function createCalc(sheets, edits = {}, known = {}) {
    const tabs = new Map(sheets.map((s) => [s.name.toLowerCase(), s]));
    const typedIn = new Map(Object.entries(edits).map(([key, text]) => [key.toLowerCase(), text]));
    const extent = new Map(sheets.map((s) => [s.name.toLowerCase(), [s.rows.length, Math.max(1, ...s.rows.map((r) => r.length))]]));
    for (const key of typedIn.keys()) {
      const cut = key.lastIndexOf("!");
      const size = extent.get(key.slice(0, cut));
      if (!size) continue;
      const p = point(key.slice(cut + 1));
      size[0] = Math.max(size[0], p.row + 1);
      size[1] = Math.max(size[1], p.col + 1);
    }
    const done = new Map();
    const busy = new Set();

    /** What was put in the cell: text the player typed, or the book's own. */
    function raw(tab, row, col) {
      const mine = typedIn.get(`${tab}!${address(row, col)}`.toLowerCase());
      if (mine !== undefined) return mine;
      const cell = tabs.get(tab)?.rows[row]?.[col] ?? null;
      if (cell === null || typeof cell !== "object") return cell;
      return cell.f ? `=${cell.f}` : cell.v ?? null;
    }
    function valueAt(tab, row, col) {
      if (!tabs.has(tab)) return bad("#REF!");
      const [rows, cols] = extent.get(tab);
      if (row >= rows || col >= cols) return null;
      const key = `${tab}!${row},${col}`;
      if (done.has(key)) return done.get(key);
      if (busy.has(key)) return bad("#REF!");
      const text = raw(tab, row, col);
      let v = text;
      if (typeof text === "string") {
        if (text.startsWith("=") && text.length > 1) {
          busy.add(key);
          try {
            v = one(work(parse(text.slice(1)), tab));
            if (typeof v === "number" && !Number.isFinite(v)) v = bad("#NUM!");
          } catch (error) {
            v = bad(/^#/.test(error.message) ? error.message : "#ERROR!");
          }
          busy.delete(key);
          const spare = known[`${tabs.get(tab).name}!${address(row, col)}`];
          if (isBad(v) && ["#NAME?", "#ERROR!"].includes(v.error) && spare !== undefined) v = spare;
        } else v = typedIn.has(`${tab}!${address(row, col)}`.toLowerCase()) ? typed(text) : text === "" ? null : text;
      }
      done.set(key, v);
      return v;
    }
    function range({ sheet, a, b }, home) {
      const tab = (sheet ?? home).toLowerCase();
      if (!tabs.has(tab)) return bad("#REF!");
      const last = Math.min(b.row, Math.max(extent.get(tab)[0] - 1, b.row === Infinity ? 0 : b.row));
      const cells = [];
      for (let r = a.row; r <= last && r < a.row + 5000; r++) {
        const line = [];
        for (let c = a.col; c <= b.col; c++) line.push(valueAt(tab, r, c));
        cells.push(line);
      }
      return { cells };
    }
    function work(node, home) {
      if ("v" in node) return node.v;
      if (node.a?.row !== undefined) return node.one ? valueAt((node.sheet ?? home).toLowerCase(), node.a.row, node.a.col) : range(node, home);
      if (node.call) {
        const { call, args } = node;
        // These two only look at the side they need.
        if (call === "IF") {
          const yes = args[0] ? truth(one(work(args[0], home))) : bad("#N/A");
          return isBad(yes) ? yes : yes ? one(work(args[1] ?? { v: true }, home)) : args[2] ? one(work(args[2], home)) : false;
        }
        if (call === "IFERROR") {
          const v = one(work(args[0], home));
          return isBad(v) ? (args[1] ? one(work(args[1], home)) : null) : v;
        }
        if (call === "IFS") {
          for (let k = 0; k + 1 < args.length; k += 2) {
            const yes = truth(one(work(args[k], home)));
            if (isBad(yes) || yes) return isBad(yes) ? yes : one(work(args[k + 1], home));
          }
          return bad("#N/A");
        }
        if (!Object.hasOwn(CALLS, call)) return bad("#NAME?");
        return CALLS[call](...args.map((a) => work(a, home)));
      }
      const a = one(work(node.a, home));
      if (isBad(a)) return a;
      if (node.op === "neg") { const v = number(a); return isBad(v) ? v : -v; }
      const b = one(work(node.b, home));
      if (isBad(b)) return b;
      if (node.op === "&") return say(a) + say(b);
      if (["=", "<>", "<", ">", "<=", ">="].includes(node.op)) return compareTwo(node.op, a, b);
      const [x, y] = [number(a), number(b)];
      if (isBad(x) || isBad(y)) return isBad(x) ? x : y;
      if (node.op === "/") return y ? x / y : bad("#DIV/0!");
      return node.op === "+" ? x + y : node.op === "-" ? x - y : node.op === "*" ? x * y : x ** y;
    }

    return {
      value: (tab, row, col) => valueAt(tab.toLowerCase(), row, col), raw: (tab, row, col) => raw(tab.toLowerCase(), row, col), size: (tab) => extent.get(tab.toLowerCase()),
      /** A tab as marking wants it: { v, t, f } for each cell. */
      grid(tab) {
        const [rows, cols] = extent.get(tab.toLowerCase());
        return Array.from({ length: rows }, (_, r) => Array.from({ length: cols }, (_, c) => {
          const v = valueAt(tab.toLowerCase(), r, c);
          const text = raw(tab.toLowerCase(), r, c);
          const f = typeof text === "string" && text.startsWith("=") && text.length > 1 ? text : null;
          return { v: isBad(v) ? null : v, t: isBad(v) ? v.error : typeof v === "number" ? String(Math.round(v * 1e4) / 1e4) : say(v), ...(f ? { f } : {}) };
        }));
      },
    };
  }

  Object.assign(globalThis, { createCalc, formulaParts: { parse, shift, typed, address, point, quote, isBad, FUNCTIONS: [...Object.keys(CALLS), "IF", "IFERROR", "IFS"].sort() } });
}
