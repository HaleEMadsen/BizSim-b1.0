// Run with:  node --test
const test = require("node:test");
const assert = require("node:assert/strict");
require("../assets/data.js");
require("../src/rng.js");
require("../src/epilogue.js");
require("../assets/ledger.js");
require("../src/world.js");
require("../src/ledger.js");
require("../src/relations.js");
require("../src/repute.js");
require("../src/people.js");
require("../src/desks.js");
require("../src/remarks.js");
require("../src/talk.js");
require("../src/library/gossip.js");
require("../src/whispers.js");
require("../src/manners.js");
require("../src/printing.js");
require("../src/staff.js");
require("../src/company.js");
require("../src/boards.js");

const { rooms } = globalThis.BIZSIM;
const { createCompany, createDesks, createStaff, PAGES } = globalThis;
const STAFFING = { departments: [["Finance", 10]], total: 47, remote: 6 };

function seededRandom(seed) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
}

test("every page in the rooms exists, and every page is somewhere", () => {
  const shown = new Set(Object.values(rooms).flatMap((r) => r.uses.map((u) => u.info).filter(Boolean)));
  assert.deepEqual([...shown].sort(), Object.keys(PAGES).sort());
});

test("pages have something on every line", () => {
  const company = createCompany();
  for (const [name, page] of Object.entries(PAGES))
    for (let turn = 0; turn < 9; turn++) {
      const { title, rows = [], term } = page(company, turn, STAFFING);
      assert.ok(title && (rows.length || term), name);
      for (const cell of [...rows.flat(), ...(term || [])])
        assert.ok(!/undefined|NaN|^$/.test(String(cell)), `${name}: ${cell}`);
    }
});

test("a surprise is any of the three, equally often, and no page says which", () => {
  const seen = { bear: 0, base: 0, bull: 0 };
  for (let n = 0; n < 300; n++) {
    const company = createCompany();
    company.open({ mode: "apprentice", role: "ceo", outlook: "surprise" }, () => n / 300);
    const { outlook, history, surprise } = company.state.run;
    seen[outlook]++;
    assert.ok(surprise);
    if (n % 100) continue;
    for (const [name, page] of Object.entries(PAGES))
      for (let turn = 0; turn < 6; turn++) assert.ok(!new RegExp(`\\b(${outlook}|${history}|surprise) ?(case)?\\b`, "i").test(JSON.stringify(page(company, turn, STAFFING))), name);
  }
  assert.deepEqual(seen, { bear: 100, base: 100, bull: 100 });
});

for (const outlook of [null, "bear", "base", "bull"]) test(`the statements agree with each other: ${outlook ?? "as written"}`, () => {
  const company = createCompany();
  if (outlook) company.open({ mode: "apprentice", role: "ceo", outlook });
  const { bridge, cashFlow } = company.state;
  assert.ok([...Object.values(bridge), ...company.state.mrr].every((n) => n > 0) && Number.isInteger(cashFlow.operating));
  assert.equal(company.state.run?.outlook ?? null, outlook);
  for (const [name, page] of Object.entries(PAGES)) assert.ok(!/undefined|NaN/.test(JSON.stringify(page(company, 0, STAFFING))), name);
  const { state } = company;
  for (let m = 1; m <= (outlook ? 60 : 1); m++) {
    if (outlook) company.showMonth(m);
    const { won, expanded, lost } = state.bridge;
    const [before, now] = state.mrr.slice(-2);
    assert.equal(before + won + expanded - lost, now);
    const { assets, liabilities, equity } = company.position();
    assert.equal(assets, liabilities + equity);
    if (m % 3 === 0) assert.ok(Math.abs(company.quarters().reduce((a, b) => a + b) - state.mrr.reduce((a, b) => a + b)) < 3);
    for (const [name, page] of Object.entries(PAGES)) assert.ok(!/undefined|NaN/.test(JSON.stringify(page(company, 0, STAFFING))), `${name}, month ${m}`);
  }
});

test("an event changes what the boards say", () => {
  const company = createCompany();
  const read = (name) => JSON.stringify(PAGES[name](company, 0, STAFFING));
  const before = ["recurring", "income", "glance", "quarters", "staffing", "calendar"].map(read);
  company.closeMonth({ won: 40, expanded: 10, lost: 5, people: { openRoles: 0 } });
  const after = ["recurring", "income", "glance", "quarters", "staffing", "calendar"].map(read);
  before.forEach((page, n) => assert.notEqual(page, after[n]));
  assert.equal(company.state.mrr.at(-1), 825);
  assert.equal(company.state.mrr.length, 12);
  assert.equal(createCompany().state.mrr.at(-1), 780, "each game starts afresh");
  assert.throws(() => company.update({ mispelt: 1 }));
});

test("cards move across a planning board without going missing", () => {
  const company = createCompany();
  const { sprint } = company.state.boards;
  const total = sprint.todo + sprint.doing + sprint.done;
  for (let n = 0; n < 100; n++) {
    company.moveCard("sprint");
    assert.equal(sprint.todo + sprint.doing + sprint.done, total);
  }
  assert.ok(sprint.round > 12, "one sprint follows another");
});

test("desks fill up with work, some jobs faster than others", () => {
  const owners = Object.entries(rooms).flatMap(([room, { seats }]) =>
    seats.filter((s) => s.role !== "spare").map((seat) => ({ room, seat, care: 50 })),
  );
  const desks = createDesks(owners, seededRandom(3));
  const all = owners.map(({ seat }) => desks.at(seat));
  const load = () => all.reduce((sum, d) => sum + desks.fullness(d.seat), 0);
  const before = load();
  for (let t = 0; t < 1800; t++) desks.update(1, () => true);
  assert.ok(load() > before * 1.4);
  const papers = (team) => Math.max(...all.filter((d) => d.seat.team === team).map((d) => d.papers.length));
  assert.ok(papers("Legal") > papers("Engineering") * 2);
  const still = load();
  for (let t = 0; t < 900; t++) desks.update(1, () => false);
  assert.equal(load(), still, "an empty chair makes no mess");
});

test("documents leave one desk and land on another, and full desks get cleared", () => {
  const used = [];
  const staff = createStaff(rooms, seededRandom(11), (thing) => used.push(thing.info));
  let filed = 0;
  let delivered = 0;
  const wasFiling = new Set();
  let total = 0;
  let steps = 0;
  for (let t = 0; t < 2700; t += 0.1) {
    staff.update(0.1, null);
    for (const p of staff.people) {
      const step = p.plan[0];
      if (step?.handed && !step.counted) delivered += step.counted = 1;
      const filing = p.plan.some((s) => s.filing);
      if (filing && !wasFiling.has(p)) filed++;
      if (filing) wasFiling.add(p);
      else wasFiling.delete(p);
      total += staff.desks.fullness(p.home.seat);
      steps++;
    }
  }
  const usual = total / steps;
  console.log(`delivered ${delivered}, filed ${filed}, desks ${(usual * 100).toFixed()}% full`);
  const atBoards = used.filter((info) => info === "sprint" || info === "onboarding" || info === "campaigns").length;
  assert.ok(atBoards > 3, `${atBoards} visits to the planning boards`);
  assert.ok(delivered > 40 && filed > 3);
  assert.ok(usual > 0.3 && usual < 0.75, "cluttered, not buried");
});

test("the tidy keep a tidier desk", () => {
  const [seat] = rooms.cfo.seats.filter((s) => s.rank === 1);
  const load = (care) => {
    const desks = createDesks([{ room: "cfo", seat, care }], seededRandom(4));
    for (let t = 0; t < 600; t++) desks.update(1, () => true);
    return desks.fullness(seat);
  };
  assert.ok(load(95) < load(5));
});

test("the untidiest, busiest person still has a desk, and the game still starts", () => {
  const seats = Object.values(rooms).flatMap((r) => r.seats).filter((s) => s.role !== "spare");
  const owners = seats.map((seat) => ({ room: "cfo", seat, care: 0, load: () => 100 }));
  const desks = createDesks(owners, () => 0.999);
  for (const seat of seats) assert.ok(desks.fullness(seat) <= 1.1);
});

test("the company's name is invented, varies, and says nothing of which history it is", () => {
  const names = Array.from({ length: 400 }, (_, seed) => firmName(seed * 7919));
  assert.ok(new Set(names).size > 250);
  assert.equal(firmName(7919), names[1], "the same game keeps its name");
  assert.equal(firmName.length, 1, "it is drawn from the seed and nothing else");
  for (const { name } of Object.values(EPILOGUE)) assert.ok(!names.some((each) => new RegExp(name, "i").test(each)));
});
