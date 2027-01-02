// Run with:  node --test
// The furniture that repays a closer look, and the furniture that doesn't.
const test = require("node:test");
const assert = require("node:assert/strict");
require("../assets/data.js");
require("../assets/ledger.js");
require("../assets/detail.js");
for (const name of ["rng", "ledger", "relations", "repute", "people", "nature", "company", "ceo", "judge", "career", "knowledge", "knowhow", "meetings", "journal", "buzz", "pace", "pacing", "turnover", "happenings", "disaster", "orgplan", "zip", "papers", "workbooks", "reports", "formula", "finbooks", "bookmaker", "finbooks-manager", "finbooks-deputy", "google", "files", "confidence", "analyst", "hard", "trail", "trouble", "negotiation", "parley", "blindspot", "chairing", "lessons", "sitdown", "crisis", "sidelined", "reading", "numbers", "podium", "followup", "ownwords", "recall", "mentoring", "master", "skills", "finance", "tells", "routines", "smalltalk", "almanac", "ambitions", "aftermath", "dealings", "inbox", "outside", "exit", "library/friction", "library/lapses", "library/tokens", "library/occasions", "intent", "waiting", "interruptions", "clashes", "lapses", "tokens", "offices", "occasions", "run", "epilogue", "verdict", "curios"]) require(`../src/${name}.js`);
for (const name of ["odds", "turnover", "happenings", "disaster", "world", "story-winner", "story-plodder", "story-bear", "finance", "people", "strategy", "operations", "assistance", "paperwork", "disputes", "board", "tempers", "hard", "trouble", "flaws", "agendas", "surprises", "negotiations", "glossary", "intrigue", "crises", "sidelining", "capstones", "undercurrents", "ambitions", "inbox", "outside", "finance-outside", "trade", "trades", "concepts", "mannerisms", "routines", "lives", "finance-ideas", "finance-work", "finance-work-manager", "finance-work-deputy", "finance-work-small", "finance-work-firm", "cases", "numbers", "finance-office", "finance-office-talks", "finance-office-later"]) require(`../src/library/${name}.js`);
const { createCurios, isCurio, createRun, createPeople, createCompany, createRandom, seedFrom } = globalThis;
const { rooms } = globalThis.BIZSIM;
const bad = /undefined|NaN|null|\[object|Infinity/;

function office({ track, seed = 1, people = [], random = () => 0.9 } = {}) {
  const company = createCompany();
  company.open({ mode: "apprentice", role: track, outlook: "base" });
  const crew = createPeople(createRandom(seedFrom(seed, "crew")));
  const run = createRun({ seed, crew, company, seen: [], track });
  const staff = { people, inRoom: (id) => people.filter((p) => p.room === id), schedule: () => [] };
  const curios = createCurios({ run, crew, staff, company, random });
  const look = (kind, room = "cfo", now = 0) => curios.look({ kind }, { room, x: 0, y: 0 }, now);
  return { run, crew, company, curios, people, look };
}
const text = (found) => (typeof found === "string" ? found : JSON.stringify(found));

test("everything in the rooms that can be looked at has something to say", () => {
  let looked = 0;
  for (const track of [undefined, "cfo"]) {
    const { curios } = office({ track });
    for (const [room, { uses }] of Object.entries(rooms)) for (const use of uses.filter(isCurio)) {
      const found = text(curios.look(use, { room, x: 0, y: 0 }, looked++));
      assert.ok(found.length > 10 && !bad.test(found), `${room} ${use.kind}: ${found}`);
    }
  }
  assert.ok(looked > 20, `${looked}`);
});

test("the safe opens for whoever finds the numbers, once, and not under the eyes of Finance", () => {
  for (const track of [undefined, "cfo"]) {
    const { run, curios, people, look } = office({ track });
    assert.match(look("safe"), /haven't got any/);
    assert.ok([...Array(20).keys()].some((n) => /ask my portrait/.test(curios.margin("accounting", n) ?? "")), "a book points the way");
    assert.ok(!look("portrait", "storage").includes(curios.numbers()));
    assert.ok(look("portrait", "storage").includes(curios.numbers()), "a second look finds them");
    const head = { who: run.headOf("cfo"), room: "cfo", x: 0, y: 0 };
    people.push(head);
    assert.match(look("safe"), /full attention/);
    head.room = "break";
    const letter = look("safe");
    assert.equal(letter.title, "In the safe");
    assert.ok(!bad.test(letter.note), letter.note);
    assert.equal(run.state.overheard.length, 1);
    assert.equal(typeof look("safe"), "string");
    assert.equal(run.state.overheard.length, 1);
    assert.deepEqual(JSON.parse(JSON.stringify(run.state.curios)), run.state.curios, "and it can be saved");
  }
});

test("Justice has one note a month, and any names in it are true", () => {
  let named = 0;
  for (let seed = 1; seed <= 30; seed++) {
    const { run, crew, look } = office({ seed });
    const { note } = look("justice", "hr");
    assert.match(look("justice", "hr").note, /nothing new/);
    const found = crew.people.filter((p) => note.includes(p.name));
    if (found.length === 2) {
      named++;
      assert.ok(crew.isEnemy(...found) || crew.isEnemy(found[1], found[0]) || crew.isAlly(...found) || crew.isAlly(found[1], found[0]), note);
    }
    run.state.month++;
    assert.ok(!/nothing new/.test(look("justice", "hr").note));
  }
  assert.ok(named > 5 && named < 25, `${named} of 30 named anybody`);
});

test("ring for the receptionist three times and you'll hear about it", () => {
  const seat = { role: "receptionist" };
  const { crew, people, look } = office();
  const who = crew.people[5];
  people.push({ who, room: "lobby", home: { seat }, seated: seat });
  const before = who.regard;
  look("bell", "lobby", 1);
  look("bell", "lobby", 5);
  assert.equal(who.regard, before);
  assert.match(look("bell", "lobby", 9), /sitting right here/);
  assert.ok(who.regard < before);
});
