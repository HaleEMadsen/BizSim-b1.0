// Life besides the work: small movements, habits, small talk, what people remember, how the
// office ages, Quill's threads, and the short version of a mark.
const test = require("node:test");
const assert = require("node:assert/strict");
require("../assets/ledger.js");
require("../assets/detail.js");
for (const name of ["rng", "ledger", "relations", "repute", "people", "nature", "company", "ceo", "judge", "career", "knowledge", "knowhow", "meetings", "journal", "buzz", "pace", "pacing", "turnover", "happenings", "disaster", "orgplan", "zip", "papers", "workbooks", "reports", "google", "files", "confidence", "analyst", "hard", "trail", "trouble", "negotiation", "parley", "blindspot", "chairing", "lessons", "sitdown", "crisis", "sidelined", "reading", "numbers", "podium", "followup", "ownwords", "recall", "mentoring", "master", "skills", "tells", "routines", "smalltalk", "almanac", "library/friction", "library/lapses", "library/tokens", "library/occasions", "intent", "waiting", "interruptions", "clashes", "lapses", "tokens", "offices", "occasions", "ambitions", "aftermath", "dealings", "inbox", "outside", "exit", "run", "skim", "takeaway", "helper", "quill"]) require(`../src/${name}.js`);
for (const name of ["odds", "turnover", "happenings", "disaster", "world", "story-winner", "story-plodder", "story-bear", "finance", "people", "strategy", "operations", "assistance", "paperwork", "disputes", "cases", "numbers", "board", "tempers", "hard", "trouble", "flaws", "agendas", "surprises", "negotiations", "glossary", "intrigue", "crises", "sidelining", "capstones", "undercurrents", "ambitions", "inbox", "outside", "finance-outside", "trade", "trades", "concepts", "mannerisms", "routines", "lives"]) require(`../src/library/${name}.js`);

function career(seed = 11, saved = null) {
  const crew = createPeople(createRandom(seedFrom(seed, "crew")));
  const company = createCompany();
  company.open({ outlook: "base" });
  return createRun({ seed, crew, company, saved });
}
const forward = (run, months) => {
  for (let k = 0; k < months; k++) {
    run.state.phase = "work";
    run.goOn();
  }
};

test("most talks start with nothing to see, and no feeling has a sign of its own", () => {
  const run = career();
  const tells = createTells({ random: createRandom(5) });
  const who = run.crew.people.find((p) => p.job.rank === 1);
  const count = (regard) => {
    who.regard = regard;
    const seen = {};
    let shown = 0;
    for (let k = 0; k < 600; k++) {
      const tell = tells.of(who, "open");
      if (!tell) continue;
      shown++;
      seen[tell.text] = (seen[tell.text] ?? 0) + 1;
    }
    return { shown, seen };
  };
  const [fond, hostile] = [count(60), count(-60)];
  for (const { shown } of [fond, hostile]) assert.ok(shown > 200 && shown < 420, `${shown} of 600`);
  // Most of what somebody hostile does, a friend does too.
  const both = Object.keys(hostile.seen).filter((text) => fond.seen[text]).length;
  assert.ok(both / Object.keys(hostile.seen).length > 0.5);
  assert.ok(Math.max(...Object.values(hostile.seen)) / hostile.shown < 0.35, "nothing gives them away every time");
});

test("some have a routine, few break one, and those in trouble do so oftener", () => {
  let [had, all, idle, months] = [0, 0, 0, 0];
  let [worried, broke] = [0, 0];
  for (let seed = 1; seed < 25; seed++) {
    const { crew } = career(seed);
    const troubled = [];
    const state = {};
    const routines = createRoutines({ state, seed, people: crew.people, roll: (word) => createDice(createRandom(seedFrom(seed, word))), troubled: () => troubled });
    const mine = crew.people.filter((p) => routines.of(p));
    had += mine.length;
    all += crew.people.length;
    troubled.push(mine[0].id);
    for (let m = 2; m < 30; m++) {
      routines.month(m);
      months += mine.length - 1;
      idle += mine.slice(1).filter((p) => state.off[p.id]).length;
      worried++;
      broke += state.off[mine[0].id] ? 1 : 0;
    }
  }
  assert.ok(had / all > 0.12 && had / all < 0.42, `${had / all}`);
  assert.ok(idle / months > 0.01 && idle / months < 0.15, `${idle / months}`);
  assert.ok(broke / worried > 0.35 && broke / worried < 0.75, "a sign, and not a certain one");
});

test("small talk is seldom, and nobody asks the same thing twice", () => {
  const run = career();
  run.begin();
  forward(run, 6);
  run.career.state.promotions.push({ n: 2, title: "Something grand" });
  const p = run.crew.people.find((q) => q.job.rank === 2);
  p.regard = 40;
  const lines = [];
  for (let k = 0; k < 300; k++) {
    const found = run.smalltalk.raise(p);
    if (!found) continue;
    lines.push(found.line);
    found.done();
  }
  assert.equal(new Set(lines).size, lines.length);
  assert.ok(lines.length >= 1 && lines.length <= 3);
});

test("what people remember is short, goes with the save, and leaves with them", () => {
  const run = career();
  run.begin();
  const p = run.crew.people[8];
  for (let k = 0; k < 20; k++) run.smalltalk.remember(p, `Something they said, number ${k}`);
  assert.equal(p.memory.length, 8);
  assert.equal(run.smalltalk.memories(p).length, 6);
  run.wrote(p, [[0, "Yes?"], [1, "Good morning"]]);
  const again = career(11, JSON.parse(JSON.stringify(run.save())));
  assert.deepEqual(again.crew.people[8].memory, p.memory);
  assert.equal(again.state.talks[0].log[1][1], "Good morning");
  const fresh = again.crew.replace(again.crew.people[8], createRandom(3));
  assert.equal(fresh.memory, null);
});

test("a save from before any of this still opens and goes on", () => {
  const run = career(23);
  run.begin();
  forward(run, 5);
  const old = JSON.parse(JSON.stringify(run.save()));
  for (const key of ["routines", "smalltalk", "talks", "visited", "quill"]) delete old[key];
  for (const mind of old.minds) delete mind.memory;
  const again = career(23, old);
  assert.equal(again.state.month, 6);
  assert.deepEqual(again.smalltalk.memories(again.crew.people[3]), []);
  forward(again, 2);
  assert.equal(again.state.month, 8);
  assert.ok(again.almanac.desk().mug);
});

test("the year turns: seasons, December, and cake for some", () => {
  const run = career(4);
  run.begin();
  const seasons = new Set();
  let [holidays, cakes] = [0, 0];
  for (let k = 0; k < 24; k++) {
    seasons.add(run.almanac.outside().season);
    holidays += run.almanac.holiday();
    cakes += Boolean(run.almanac.birthday());
    assert.ok(run.almanac.comforts() >= -1 && run.almanac.comforts() <= 3);
    assert.ok(run.almanac.empty().cut >= 0);
    forward(run, 1);
  }
  assert.equal(seasons.size, 4);
  assert.equal(holidays, 2);
  assert.ok(cakes > 3 && cakes < 22, `${cakes}`);
});

test("Quill's threads: new, old, thrown away, and never more than a dozen", async () => {
  const state = {};
  const threads = createThreads(state);
  threads.add([{ who: "you-say", text: "What is churn?" }], 1);
  threads.add([{ who: "quill-says", text: "People leaving." }], 1);
  const first = threads.current() ?? threads.list()[0];
  assert.equal(first.said.length, 2);
  for (let k = 0; k < 20; k++) {
    threads.begin();
    assert.equal(threads.current(), null);
    threads.add([{ who: "you-say", text: `Question ${k}` }], 2);
  }
  assert.equal(threads.list().length, 12);
  assert.equal(threads.list()[0].title, "Question 19");
  const { id } = threads.current();
  threads.remove(id);
  assert.equal(threads.current(), null);
  assert.equal(threads.find(id), null);
  JSON.parse(JSON.stringify(state));
  // Each thread keeps to its own subject.
  let sent = null;
  const helper = createHelper({ ask: () => async (messages) => ((sent = messages), { text: "Quite." }) });
  await helper.answer("And why?", { before: [{ role: "user", content: "What is churn?" }, { role: "assistant", content: "People leaving." }] });
  assert.equal(sent.length, 3);
  await helper.answer("Something else", { before: [] });
  assert.equal(sent.length, 1);
});

test("lines that have been read are known again, and only as numbers", () => {
  const skim = createSkim();
  assert.equal(skim.seen("Sit down, please."), false);
  assert.equal(skim.seen("Sit down, please."), true);
  const next = createSkim();
  next.load(skim.save());
  assert.equal(next.seen("Sit down, please."), true);
  assert.ok(!JSON.stringify(skim.save()).includes("Sit"));
});

test("one thing to keep and one to fix, and no answers given away early", () => {
  const spoken = takeaway({ parts: [], written: { strong: "You named the cost.", better: "Say who pays for it.", found: [] } });
  assert.deepEqual(spoken, { keep: "You named the cost.", fix: "Say who pays for it." });
  const result = { parts: [{ kind: "calc", label: "Gross margin", score: 1, note: "Fine." }, { kind: "calc", label: "Cash left", score: 0, note: "It's 412: subtract the debt.", right: "412" }], written: { found: [] } };
  assert.match(takeaway(result).keep, /Gross margin/);
  assert.match(takeaway(result).fix, /Cash left/);
  assert.doesNotMatch(takeaway(result, { sealed: true }).fix, /412/);
  assert.ok(takeaway({ parts: [], written: { found: [{ ok: false, label: "Who decides" }] } }).fix.length > 5);
  const late = urgently({ given: "A", right: "A", asked: 2, late: true, why: "", clues: [] });
  assert.match(late.fix, /while it still helps/);
  assert.equal(briefly("It grew by $4.5M. That's good. " + "Long words follow here. ".repeat(20), 60), "It grew by $4.5M. That's good. Long words follow here.");
});
