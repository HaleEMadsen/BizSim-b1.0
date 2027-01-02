// Run with:  node --test
// Figures used as weapons, and the one case a year that's about figures.
const test = require("node:test");
const assert = require("node:assert/strict");
require("../assets/ledger.js");
require("../assets/detail.js");
for (const name of ["rng", "ledger", "people", "nature", "relations", "repute", "orgplan", "papers", "formula", "judge"]) require(`../src/${name}.js`);
for (const name of ["glossary", "concepts", "finance-ideas", "finance-work", "finance-work-small", "finance-work-firm", "cases", "numbers"]) require(`../src/library/${name}.js`);
require("../src/numbers.js");
require("../src/talk.js");
const { NUMBERS, FIGURE_QUESTIONS, LIBRARY, FINANCE_WORK, GLOSSARY, JOBS, createNumbers, createLedger, createPapers, createDice, createRandom, createCalc, dollars, percent, markParts, conceptsOf } = globalThis;
const text = (value, x) => (typeof value === "function" ? value(x) : value);

test("every figure has somebody to say it, a flaw, and an answer that's marked", () => {
  const titles = new Set(JOBS.map((job) => job.title));
  assert.equal(new Set(NUMBERS.map((item) => item.id)).size, NUMBERS.length);
  for (const item of NUMBERS) {
    assert.ok(item.by.length && item.by.every((dept) => ["cfo", "coo", "sales", "hr"].includes(dept)), item.id);
    assert.ok(!item.fin || titles.has(item.fin), item.id);
    assert.ok(item.text && item.flaw && item.ceo && item.looks.length >= 3, item.id);
    for (const term of item.teach) assert.ok(GLOSSARY[term], `${item.id}: ${term}`);
    for (const look of item.looks) new RegExp(look.split("|").slice(1).join("|"), "i");
    assert.ok(!/statistic|sample size|regression|correlat|median/i.test(item.text), `${item.id}: nobody says that it's statistics`);
  }
  for (const dept of ["cfo", "coo", "sales", "hr"]) assert.ok(NUMBERS.filter((item) => item.by.includes(dept)).length > 2, dept);
  assert.equal(FIGURE_QUESTIONS.length, 8);
});

const roll = (name) => createDice(createRandom([...name].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7)));
function office({ finance = false } = {}) {
  const jobs = [["Chief Financial Officer", "cfo", 3], ["Chief Operating Officer", "coo", 3], ["Head of Sales", "sales", 3], ["Head of People", "hr", 3], ["Corporate Development Lead", "cfo", 2], ["Financial Planning Analyst", "cfo", 2], ["Accountant", "cfo", 1]];
  const people = jobs.map(([title, dept, rank], id) => ({ id, name: `P${id} X`, first: `P${id}`, job: { title, dept, rank } }));
  const ceo = { id: 9, name: "Boss B", first: "Boss", job: { title: "CEO", dept: "executive", rank: 4 } };
  people.push(ceo);
  const log = { learned: [], terms: [], moments: 0 };
  const at = { m: 5 };
  const career = { state: { trust: 50 }, moment: () => log.moments++ };
  const state = {};
  const make = () => createNumbers({ state, roll, crew: { people, learn: (p, t) => log.learned.push([p.id, t]) }, boss: finance ? people[0] : ceo, career, holder: (t) => people.find((p) => p.job.title === t), headOf: (dept) => people.find((p) => p.job.rank === 3 && p.job.dept === dept), finance, now: () => at.m, quarter: () => Math.ceil(at.m / 3), learnTerms: (list) => log.terms.push(...list) });
  return { people, state, at, career, log, make, numbers: make() };
}

test("people bring figures up, and whoever has been caught out doesn't say it again", () => {
  const o = office();
  o.at.m = 1;
  assert.ok(o.people.every((p) => !o.numbers.heldBy(p)), "the first month is for finding your feet");
  o.at.m = 5;
  const held = o.people.filter((p) => o.numbers.heldBy(p));
  assert.equal(held.length, 4);
  const item = o.numbers.heldBy(held[0]);
  assert.equal(o.make().heldBy(held[0]), item, "the same after a reload");
  assert.equal(o.numbers.caught(held[0]), item);
  assert.ok(o.career.state.trust > 50 && o.log.terms.length && o.log.moments === 1);
  assert.equal(o.numbers.caught(held[0]), null, "only once");
  assert.equal(o.numbers.trophies()[0].text, item.text);
  for (o.at.m = 2; o.at.m <= 60; o.at.m++) for (const p of o.people) assert.notEqual(o.numbers.heldBy(p)?.id, item.id);
});

test("some meetings turn on a figure, and never the same one twice", () => {
  for (const finance of [false, true]) {
    const o = office({ finance });
    const seen = [];
    for (let n = 1; n <= 20; n++) {
      const plan = o.numbers.weave({ n, annual: n % 4 === 0, present: o.people.map((p) => p.id), lines: [], question: { id: "q0", text: "?" } });
      if (!plan.question.figure) continue;
      assert.ok(n > 1 && n % 4);
      assert.equal(plan.lines.length, 2);
      assert.ok(plan.question.brief.includes(plan.lines[0].text) && plan.question.looks.length);
      seen.push(plan.question.figure);
      o.numbers.answered(plan.question);
    }
    assert.ok(seen.length >= 3 && seen.length <= 12, `${seen.length} meetings`);
    assert.equal(new Set(seen).size, seen.length);
  }
});

test("the brief for a conversation has the figure, its flaw, and asks whether it was found", () => {
  const { parse } = globalThis.talkParts;
  assert.equal(parse('{"say":"Fair point.","figure":true}').figure, true);
  assert.equal(parse('{"say":"Fair point."}').figure, false);
});

const cases = [...LIBRARY.filter((t) => t.year), ...FINANCE_WORK.filter((t) => t.year)];
function* places(t) {
  for (const history of ["winner", "plodder", "cautionary-tale"]) for (let n = t.q[0]; n <= t.q[1]; n++) for (let seed = 1; seed <= 12; seed++) {
    const ledger = createLedger(history);
    const c = ledger.facts(n * 3 - 2);
    yield { c, n: { sales: "S", coo: "O", cfo: "F", hr: "H", ceo: "C" }, $: dollars, pct: percent, v: t.roll ? t.roll(createDice(createRandom(seed)), c) : {}, papers: createPapers({ ledger, seed, closed: n - 1, month: n * 3 - 2 }) };
  }
}

test("there's one case a year in each career", () => {
  for (const list of [LIBRARY, FINANCE_WORK]) {
    const mine = list.filter((t) => t.year);
    assert.deepEqual(mine.map((t) => t.year), [1, 2, 3, 4, 5]);
    for (const t of mine) assert.ok(t.q.every((n) => Math.ceil(n / 4) === t.year), t.id);
  }
});

test("a case can be answered from what's given, and a full answer earns full marks", () => {
  for (const t of cases) for (const x of places(t)) {
    const rows = t.spot && text(t.spot.rows, x);
    for (const part of ["brief", "ceo", "master", "hint", "write"]) assert.ok(!/undefined|NaN|null/.test(String(text(t[part], x) ?? "")), `${t.id}, ${part}`);
    if (rows) assert.ok(rows.some((r) => r[1]) && rows.some((r) => !r[1]) && !rows.some((r) => /undefined|NaN/.test(r.join())), t.id);
    const answer = { calc: t.calc?.map(([, v]) => String(text(v, x))), pick: t.pick?.findIndex((p) => p[1] === 3), spot: rows?.map((r) => Boolean(r[1])), split: t.split?.buckets.map(([, lo, hi]) => String((lo + hi) / 2)) };
    for (const part of markParts(t, x, answer)) if (part.kind !== "split") assert.ok(part.score > 0.99, `${t.id}: ${JSON.stringify(part)}`);
    assert.ok(conceptsOf({ kind: "lib", id: t.id }, "winner", t).length, t.id);
  }
});

test("the customers who are about to leave really do, and the workbook shows it", () => {
  const t = LIBRARY.find((item) => item.id === "case-leavers");
  let total = 0;
  for (const x of places(t)) {
    const all = x.papers.customers();
    const rows = t.spot.rows(x);
    assert.equal(rows.length, 10);
    const real = rows.map(([label, going]) => ({ going, c: all.find((c) => label.startsWith(`${c.name}, `)) }));
    const later = createPapers({ ledger: x.papers.ledger, seed: x.papers.seed, closed: 6, month: x.papers.month + 5 }).customers();
    for (const { going, c } of real) assert.equal(later.some((other) => other.id === c.id), !going, `${c.name}, four months on`);
    const worst = (list) => Math.max(...list.map(({ c }) => c.used / c.seats));
    const [out, stay] = [real.filter((r) => r.going), real.filter((r) => !r.going)];
    total += out.length;
    assert.ok(out.length >= 2 && worst(out) < Math.min(...stay.map(({ c }) => c.used / c.seats)));
  }
  assert.ok(total);
});

test("what's news stands out from its own history, and what isn't, doesn't", () => {
  const t = FINANCE_WORK.find((item) => item.id === "f-noise");
  for (const x of places(t)) for (const r of x.v.rows) {
    const m = r.was.reduce((a, b) => a + b, 0) / 8;
    const sd = Math.sqrt(r.was.reduce((a, b) => a + (b - m) ** 2, 0) / 7);
    const z = Math.abs(r.then - m) / sd;
    assert.ok(r.now === "up" ? z > 3.2 : z < 2, `${r.name}: ${z}`);
    if (r.now === "up") assert.ok(r.then - m >= 300, `${r.name}: ${r.then - m}`);
  }
});

test("SLOPE, INTERCEPT and CORREL work as they do in a real spreadsheet", () => {
  const sheet = { name: "S", rows: [[1, 3], [2, 5], [3, 7], ["odd", 90], [4, 9.5]].map((row) => row.map((v) => ({ v }))) };
  const at = (f) => createCalc([sheet], { "S!D1": f }).grid("S")[0][3];
  const value = (f) => { const c = at(f); return typeof c === "object" ? c.v ?? c.value : c; };
  const near = (f, v) => assert.ok(Math.abs(Number(value(f)) - v) < 1e-4, `${f}: ${JSON.stringify(at(f))}`);
  near("=SLOPE(B1:B5,A1:A5)", 2.15);
  near("=INTERCEPT(B1:B5,A1:A5)", 0.75);
  near("=CORREL(A1:A5,B1:B5)", 0.998381);
});
