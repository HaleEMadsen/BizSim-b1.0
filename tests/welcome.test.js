// Run with:  node --test
// The first stretch: people on their best behaviour, and a computer that fills up by degrees.
const test = require("node:test");
const assert = require("node:assert/strict");
const lists = require("node:fs").readFileSync(require("node:path").join(__dirname, "vantage.test.js"), "utf8");
require("../assets/ledger.js");
require("../assets/detail.js");
for (const [, list, dir] of lists.matchAll(/for \(const name of (\[[^\]]+\])\) require\(`\.\.\/src\/(library\/)?\$\{name\}\.js`\)/g)) for (const name of JSON.parse(list)) require(`../src/${dir ?? ""}${name}.js`);
const { Nature, TRAITS, welcomeParts, LATER_APPS, createRun, createPeople, createCompany, createRandom, seedFrom, openFile } = globalThis;

const plain = Object.fromEntries(TRAITS.map((trait) => [trait, 50]));
const someone = (traits, rest = {}) => ({ id: 1, name: "Ada Marsh", first: "Ada", sex: "woman", regard: 0, job: { title: "Controller", rank: 2 }, ...rest, traits: { ...plain, ...traits } });
function start({ seed = 1, saved, track } = {}) {
  const company = createCompany();
  company.open({ mode: "apprentice", role: track ?? "ceo", outlook: "base" });
  return createRun({ seed, crew: createPeople(createRandom(seedFrom(seed, "crew"))), company, saved, track });
}
const count = (run) => Object.keys(LATER_APPS).filter((id) => run.apps.has(id)).length;
function nextMonth(run) {
  for (const w of run.open()) w.status = "skipped";
  run.begin();
}

test("manners last as long as somebody's nature lets them, and never past the third month", () => {
  const at = (traits, m, later) => welcomeParts.strength(someone(traits), m, later);
  const hot = { neuroticism: 90, agreeableness: 10 };
  const smooth = { integrity: 10, extraversion: 75, neuroticism: 35 };
  assert.ok(at(hot, 0) > 0 && at(hot, 0) < 0.7, "they try");
  assert.equal(at(hot, 1), 0);
  assert.ok(at(smooth, 2) > 0.5, "charm is their trade");
  assert.ok(at({}, 1) < at({}, 0));
  for (const traits of [hot, smooth, {}, { integrity: 1, neuroticism: 1, conscientiousness: 99, extraversion: 99 }]) {
    assert.equal(at(traits, 3), 0);
    assert.ok(at(traits, 1, true) <= at(traits, 1), "shorter for those who come later");
  }
});

test("a face is kinder than the truth, hides nothing about ability or honesty, and drops for somebody they can't stand", () => {
  const p = someone({ agreeableness: 10, neuroticism: 90, gossip: 90, integrity: 10, competence: 10 }, { guard: 1 });
  const face = Nature.face(p);
  assert.ok(face.agreeableness > 45 && face.neuroticism < 60 && face.gossip < p.traits.gossip);
  assert.equal(face.integrity, 10);
  assert.equal(face.competence, 10);
  assert.equal(p.traits.agreeableness, 10, "they haven't changed");
  const kind = someone({ agreeableness: 90, neuroticism: 20 }, { guard: 1 });
  assert.deepEqual(Nature.face(kind), kind.traits);
  assert.ok(!Nature.strains(kind) && Nature.strains(p));
  assert.equal(Nature.face({ ...p, regard: -40 }), p.traits);
  assert.match(Nature.manners(p), /Never mention any of this/);
  assert.equal(Nature.manners(someone({})), "");
});

test("the run keeps it up to date, and a newcomer starts afresh", () => {
  const run = start();
  run.begin();
  const { people } = run.crew;
  assert.ok(people.every((p) => p.guard > 0));
  nextMonth(run);
  const second = people.filter((p) => p.guard > 0).length;
  assert.ok(second > 5 && second < people.length, `${second}`);
  for (let m = 3; m <= 8; m++) nextMonth(run);
  const recent = new Set(run.state.left.filter((x) => !x.up && (x.came ?? x.n) > 5).map((x) => x.id));
  for (const p of people) if (!recent.has(p.id)) assert.equal(p.guard, 0, p.name);
  const p = people.find((q) => !recent.has(q.id));
  run.state.left.push({ id: p.id, n: 8, name: "Old Hand", title: p.job.title, why: "left" });
  run.guise.look();
  assert.ok(p.guard > 0);
  Object.assign(run.state.left.at(-1), { up: true });
  run.guise.look();
  assert.equal(p.guard, 0, "moving up a desk doesn't make anybody new");
});

test("the computer begins with a few things and fills up as there's a use for them", () => {
  for (const track of [undefined, "cfo"]) for (const seed of [1, 2, 3]) {
    const run = start({ seed, track });
    run.begin();
    assert.ok(count(run) <= 3, `${count(run)} on the first morning`);
    assert.ok(!run.state.mail.some((x) => /your (computer|desktop)/i.test(x.subject)), "nothing is announced on the first morning");
    assert.ok(!run.apps.has("trail") && !run.apps.has("record"));
    nextMonth(run);
    for (const id of ["files", "trail", "money"]) assert.ok(run.apps.has(id) && (run.apps.fresh(id) || id === "files"), id);
    assert.equal(run.state.mail.filter((x) => /on your computer/i.test(x.subject)).length, 1, "one letter, and not three");
    nextMonth(run);
    for (const id of ["books", "sales", "news", "terms"]) assert.ok(run.apps.has(id), id);
    assert.ok(run.apps.has("post") && run.apps.has("analyst"), "one that isn't listed is always there");
    run.apps.opened("news");
    assert.ok(!run.apps.fresh("news"));
    run.apps.opened("slides");
    assert.ok(run.apps.has("slides"), "a link to it is as good as a use for it");
    const again = start({ seed, track, saved: structuredClone(run.state) });
    assert.equal(count(again), count(run));
  }
});

test("marked work brings the record, and papers bring Files", async () => {
  const run = start();
  run.begin();
  await run.submit(run.open()[0].key, { text: "We should wait a quarter, because the cost is certain and the gain isn't.", calc: [], split: [], spot: [], pick: 0 });
  assert.ok(run.apps.has("record") && run.apps.fresh("record"));
  const letter = run.state.mail.at(-1);
  assert.match(`${letter.subject} ${letter.text}`, /My record/);
});

test("a game from before this keeps everything it had", () => {
  const run = start();
  run.begin();
  const saved = structuredClone(run.state);
  delete saved.apps;
  const old = start({ saved });
  assert.equal(count(old), Object.keys(LATER_APPS).length);
});

test("the sealed file says who was putting it on", () => {
  const run = start();
  for (let m = 1; m <= 5; m++) m === 1 ? run.begin() : nextMonth(run);
  const group = openFile(run).groups.find((g) => g.id === "manners");
  assert.ok(group.items.length > 2);
  for (const x of group.items) assert.ok(!/undefined|NaN|null/.test(JSON.stringify(x)) && /^Underneath, somebody who /.test(x.text), x.text);
});
