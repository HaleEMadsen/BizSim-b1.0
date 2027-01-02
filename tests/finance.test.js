// Run with:  node --test
// The finance career's work: every spreadsheet and small job has to make sense in every quarter
// of every history that can draw it, and the CFO's own answer has to earn full marks.
const test = require("node:test");
const assert = require("node:assert/strict");
require("../assets/ledger.js");
require("../assets/detail.js");
for (const name of ["rng", "ledger", "people", "nature", "relations", "repute", "orgplan", "zip", "papers", "workbooks", "reports", "formula", "finbooks", "bookmaker", "finbooks-manager", "finbooks-deputy", "google", "files", "ceo", "judge"]) require(`../src/${name}.js`);
for (const name of ["glossary", "finance-work", "finance-work-manager", "finance-work-deputy", "finance-work-small", "finance-work-firm", "cases", "numbers"]) require(`../src/library/${name}.js`);
const { FINANCE_WORK, FINBOOKS, GLOSSARY, JOBS, createCalc, createLedger, createDice, createRandom, createPapers, dollars, percent, markParts, finbookYear, finbookThree } = globalThis;

const who = { analyst: "Ann Lee", controller: "Con Troller", coo: "Cy Oo", sales: "Sal Es", hrHead: "Hana Rr", development: "Dev Lee" };
const n = { ceo: "Cee Oh", cfo: "Cef Oh", coo: "Cy Oo", sales: "Sal Es", hr: "Hana Rr" };
const text = (value, x) => (typeof value === "function" ? value(x) : value);
const bad = /undefined|NaN|null|Infinity|\[object/;
const books = Object.fromEntries(Object.keys(FINBOOKS).map((id) => [id, FINANCE_WORK.find((t) => t.book === id)]));

/** Every quarter in which a task may be set, in every history. */
function* places(task, seeds = 3) {
  const [from, to] = task.q ?? [1, 4];
  for (const history of ["winner", "plodder", "cautionary-tale"]) {
    const ledger = createLedger(history);
    for (let q = from; q <= to; q++) for (let seed = 1; seed <= seeds; seed++) {
      const papers = createPapers({ ledger, seed, closed: q - 1, month: q * 3 - 2 });
      const c = ledger.facts(q * 3 - 2);
      const roll = task.book ? (d) => FINBOOKS[task.book].roll(d, c, papers) : task.roll;
      yield { label: `${task.id} in ${history} Q${q}, seed ${seed}`, x: { c, papers, n, $: dollars, pct: percent, v: roll ? roll(createDice(createRandom(seed * 31)), c) : {} } };
    }
  }
}
const paperOf = (book, edits) => ({ grid: createCalc(book.sheets, edits).grid(book.hand), live: (more) => createCalc(book.sheets, { ...edits, ...more }).grid(book.hand) });

test("every small job and every brief makes sense wherever it can come up", () => {
  const titles = new Set(JOBS.map((job) => job.title));
  for (const task of FINANCE_WORK) for (const { x, label } of places(task)) {
    for (const part of ["brief", "ceo", "write", "hint", "master"]) assert.ok(text(task[part], x) && !bad.test(text(task[part], x)), `${label}, ${part}: ${text(task[part], x)}`);
    for (const row of text(task.table, x) ?? []) assert.ok(!bad.test(row.join("|")), `${label}: ${row}`);
    for (const [name, value] of task.calc ?? []) assert.ok(Number.isFinite(text(value, x)), `${label}: ${name}`);
    for (const term of task.teach) assert.ok(GLOSSARY[term], `${label}: no meaning for ${term}`);
    for (const look of task.looks) for (const pattern of look.split("|").slice(1)) assert.doesNotThrow(() => new RegExp(pattern, "i"), label);
    for (const [title] of task.clues ?? []) assert.ok(titles.has(title), `${label}: ${title}`);
    assert.ok(task.concepts.length, label);
    if (task.pick) assert.equal(task.pick.filter((p) => p[1] === 3).length, 1, label);
  }
});

test("a right answer to a small job is marked right", () => {
  for (const task of FINANCE_WORK.filter((t) => !t.book)) for (const { x, label } of places(task, 6)) {
    const answer = { calc: task.calc?.map(([, v]) => String(Math.round(text(v, x) * 100) / 100)), pick: task.pick?.findIndex((p) => p[1] === 3), rank: task.rank?.items, spot: text(task.spot?.rows, x)?.map(([, wrong]) => Boolean(wrong)) };
    for (const part of markParts(task, x, answer)) assert.ok(part.score > 0.99, `${label}: ${JSON.stringify(part)}`);
  }
});

test("the CFO's own spreadsheet earns full marks, and an empty one next to nothing", () => {
  for (const [id, whole] of Object.entries(FINBOOKS)) for (const { x, label } of places(books[id])) {
    const book = whole.book(x, who);
    const edits = whole.solve(x);
    for (const sheet of book.sheets) for (const row of sheet.rows) for (const cell of row) assert.ok(!bad.test(String(cell?.v ?? "")), `${label}: ${cell?.v}`);
    const [mine, blank] = [edits, {}].map((e) => { const paper = paperOf(book, e); return whole.check(paper.grid, x, paper); });
    for (const part of mine) assert.ok(part.score > 0.99, `${label}: ${part.label} is ${part.score}. ${part.note}`);
    assert.ok(blank.reduce((a, p) => a + p.score, 0) / blank.length < 0.12, `${label}: an empty sheet earns ${blank.map((p) => p.score)}`);
  }
});

test("the best choice can't be told by its length", () => {
  const all = FINANCE_WORK.filter((t) => t.pick);
  const longest = all.filter((t) => t.pick.reduce((a, b) => (b[0].length > a[0].length ? b : a))[1] === 3).length;
  assert.ok(longest / all.length < 0.67, `${longest} of ${all.length}`);
});

/** What the CFO's own sheet comes to on the line called `label`: its figures, left to right. */
function solved(id, x) {
  const book = FINBOOKS[id].book(x, who);
  const { grid } = paperOf(book, FINBOOKS[id].solve(x));
  return (label) => {
    const row = grid.find((cells) => String(cells[0]?.v ?? "").replace(/^!/, "") === label);
    assert.ok(row, `${id} has a line called ${label}`);
    return row.slice(1).map((cell) => cell?.v).filter((v) => typeof v === "number");
  };
}
const near = (a, b, label, by = 1e-6) => assert.ok(Math.abs(a - b) <= Math.max(by, Math.abs(b) * by), `${label}: ${a}, and by another road ${b}`);

test("the harder sheets come out the same when they're worked out another way", () => {
  for (const { x, label } of places(books.loan)) {
    const line = solved("loan", x);
    const [sum] = line("What reaches our account").map((v) => v / (1 - x.v.fee));
    const [a, b] = line("Payment each quarter");
    for (const [rate, pay, k] of [[x.v.a, a, 3], [x.v.b, b, 7]]) {
      let owed = sum;
      let paid = 0;
      for (let n = 0; n < 20; n++) { const interest = (owed * rate) / 4; owed -= pay - interest; paid += interest; }
      near(owed, 0, `${label}: owed at the end`, 1e-3);
      near(line("Quarter 20").at(k), 0, `${label}: owed at the end, on the sheet`, 1e-3);
      near(line("Interest over the whole of it")[k === 3 ? 0 : 1], paid, label);
    }
    // At its real cost, the payments are worth just what reached us.
    const [real] = line("The real cost, a year");
    let worth = 0;
    for (let n = 1; n <= 20; n++) worth += a / (1 + real / 4) ** n;
    near(worth, sum * (1 - x.v.fee), `${label}: real cost`, 1e-4);
  }
  for (const { x, label } of places(books.three)) {
    const { b, a } = finbookThree(x);
    near(solved("three", x)("As it stands")[0], finbookYear(b, a)[3].cash, `${label}: cash`, 1e-3);
  }
  for (const { x, label } of places(books.tree)) {
    // Every way it can go, one at a time.
    const { v } = x;
    let pilot = -v.trial;
    for (const good of [true, false]) {
      const chance = v.odds.map((p, k) => p * (good ? v.good[k] : 1 - v.good[k]));
      pilot += Math.max(0, chance.reduce((all, p, k) => all + p * v.values[k], 0) * (1 - v.late));
    }
    near(solved("tree", x)("Trying it first is worth, less the trial")[0], pilot, label);
  }
});
