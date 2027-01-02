// Run with:  node --test
// Lessons that come back, help that fades, marks that get harder, and the page that sums it up.
const test = require("node:test");
const assert = require("node:assert/strict");
require("../assets/ledger.js");
require("../assets/detail.js");
for (const name of ["rng", "ledger", "relations", "repute", "people", "nature", "company", "ceo", "judge", "career", "knowledge", "knowhow", "meetings", "journal", "buzz", "pace", "pacing", "turnover", "happenings", "disaster", "orgplan", "zip", "papers", "workbooks", "reports", "google", "files", "confidence", "analyst", "hard", "trail", "trouble", "negotiation", "parley", "blindspot", "chairing", "lessons", "sitdown", "crisis", "sidelined", "reading", "numbers", "podium", "followup", "ownwords", "recall", "mentoring", "master", "skills", "tells", "routines", "smalltalk", "almanac", "library/friction", "library/lapses", "library/tokens", "library/occasions", "intent", "waiting", "interruptions", "clashes", "lapses", "tokens", "offices", "occasions", "ambitions", "aftermath", "dealings", "inbox", "outside", "exit", "run"]) require(`../src/${name}.js`);
for (const name of ["odds", "turnover", "happenings", "disaster", "world", "story-winner", "story-plodder", "story-bear", "finance", "people", "strategy", "operations", "assistance", "paperwork", "disputes", "cases", "numbers", "board", "tempers", "hard", "trouble", "flaws", "agendas", "surprises", "negotiations", "glossary", "intrigue", "crises", "sidelining", "capstones", "undercurrents", "ambitions", "inbox", "outside", "finance-outside", "trade", "trades", "concepts", "primers", "primer-lessons", "asks", "mannerisms", "routines", "lives"]) require(`../src/library/${name}.js`);
const { CONCEPTS, conceptsOf, LIBRARY, STORIES, SURPRISES, createRun, createPeople, createCompany, createRandom, createDice, seedFrom, createRecall, rungOf, helpWith, hintFor, harden, judge, writeMaster, skillsOf } = globalThis;
const { drama, after } = require("./play.js");

function start({ seed = 1, outlook = "base", ask, saved } = {}) {
  const company = createCompany();
  company.open({ mode: "apprentice", role: "ceo", outlook });
  return createRun({ seed, crew: createPeople(createRandom(seedFrom(seed, "crew"))), company, ask, saved });
}

function answer(run, key, well) {
  const t = run.task(key);
  const value = (v) => (typeof v === "function" ? v(t.x) : v);
  if (!well) return { calc: (t.calc || []).map(() => "-7777"), pick: t.pick?.findIndex((p) => p[1] < 2), text: "Dunno, sorry about that really" };
  return { calc: (t.calc || []).map(([, v]) => String(value(v))), pick: t.pick?.findIndex((p) => p[1] === 3), rank: t.rank?.items, split: t.split?.buckets.map(([, low, high]) => String((low + high) / 2)), spot: t.spot?.rows.map(([, wrong]) => Boolean(wrong)), text: `${t.ceo} ${t.looks.map((l) => l.split("|")[1]).join(" ")}` };
}

/** Play to the end of quarter `until`. `well` decides how each piece goes. */
async function play(run, until, well) {
  if (!run.state.month) run.begin();
  while (true) {
    for (const work of run.open()) if (work.kind !== "parley") await run.submit(work.key, answer(run, work.key, well(run, work)));
    await drama(run);
    if (run.endMonth().meeting) {
      await run.speak(run.meeting(), "I would watch the pipeline, because it shows revenue before revenue does.");
      await after(run);
      await run.closeQuarter();
      if (run.quarter() >= until) return;
    }
    if (!run.goOn()) return;
  }
}

test("every idea has all its words, real assignments, and enough of them to come back in", () => {
  const names = new Set([...LIBRARY.map((t) => t.id), ...Object.entries(STORIES).flatMap(([h, list]) => list.map((_, n) => `${h}:${n}`)), ...SURPRISES.map((s) => `!${s.id}`)]);
  const heads = ["ceo", "cfo", "coo", "sales", "hr"];
  for (const c of Object.values(CONCEPTS)) {
    for (const key of ["name", "idea", "hint", "read"]) assert.ok(c[key]?.length > 10, `${c.id}: ${key}`);
    assert.ok(heads.includes(c.by) && c.clep.length === 2, c.id);
    const works = c.works.map((w) => w.replace("~", ""));
    assert.equal(new Set(works).size, works.length, `${c.id} lists something twice`);
    for (const w of works) assert.ok(names.has(w), `${c.id}: ${w}`);
    assert.ok(works.filter((w) => !/[:!]/.test(w)).length >= 4, `${c.id} has too few assignments`);
  }
  const bare = LIBRARY.filter((t) => !conceptsOf({ kind: "lib", id: t.id }, "winner").length).map((t) => t.id);
  assert.deepEqual(bare, ["politics-work"]);
});

test("a lesson comes back until it has been right twice, in different quarters", () => {
  const recall = createRecall({ state: {}, history: "winner", tasks: () => null });
  const work = (id) => ({ kind: "lib", id, key: `lib-${id}`, title: id, area: "market" });
  assert.equal(recall.note(work("cust-loss"), 30, 2), null, "the first time isn't an echo");
  assert.deepEqual([recall.due(4), recall.due(5)], [[], ["leaving-compounds"]]);
  const again = recall.note(work("quiet-customers"), 40, 5);
  assert.ok(!again.ok && again.before.title === "cust-loss");
  assert.deepEqual(recall.due(7), ["leaving-compounds"], "sooner the second time");
  assert.ok(recall.note(work("leaving-or-growing"), 80, 7).ok);
  assert.ok(recall.ideas["leaving-compounds"].open);
  assert.equal(recall.note(work("leaving-or-growing"), 80, 7), null, "one piece of work counts once");
  recall.note(work("signed-or-kept"), 80, 12);
  assert.ok(!recall.ideas["leaving-compounds"].open);
  assert.deepEqual(recall.due(20), []);
  assert.equal(recall.note(work("moat"), 90, 3), null, "nothing to say about what was never missed");
});

test("in a whole career, what was missed is asked again, usually about three quarters later", async () => {
  let [missed, back] = [0, 0];
  for (const [seed, outlook] of [[3, "bull"], [4, "base"], [5, "bear"]]) {
    const run = start({ seed, outlook });
    await play(run, 9, (r, w) => r.quarter() > 2 || w.kind !== "lib");
    for (const idea of Object.values(run.recall.ideas)) {
      if (idea.met[0].n > 2) continue;
      missed++;
      if (idea.met.some((x) => x.n >= 4 && x.key !== idea.met[0].key)) back++;
    }
    const echoes = run.finished().filter((w) => w.result?.echo);
    assert.ok(echoes.length, "and it's said afterwards");
    for (const w of echoes) assert.notEqual(w.result.echo.before.key, w.key);
  }
  console.log(`${back} of ${missed} missed lessons came back by quarter 9`);
  assert.ok(back / missed > 0.75, `${back} of ${missed}`);
});

test("help is earned away, subject by subject, and comes back after a bad patch", () => {
  const r = (score, area = "finance", more = {}) => ({ key: "lib-x", area, score, ...more });
  assert.equal(rungOf([], "finance"), 0);
  assert.equal(rungOf([r(70), r(70)], "finance"), 1);
  assert.equal(rungOf([r(80), r(80)], "finance"), 2);
  assert.equal(rungOf([r(80), r(80)], "people"), 0, "only in that subject");
  assert.equal(rungOf([r(80), r(80), r(20)], "finance"), 1);
  assert.equal(rungOf([r(80), r(80), r(20), r(20)], "finance"), 0);
  assert.equal(rungOf([r(58, "finance", { plain: 76 }), r(80)], "finance"), 2, "harder marking doesn't bring it back");
  assert.equal(rungOf([{ ...r(95), key: "ease-1" }, { ...r(95), key: "reading-1" }], "finance"), 0, "favours aren't finance");
  const dice = createDice(createRandom(1));
  const help = (results, before) => helpWith({ results, area: "finance", ideas: ["sunk"], task: {}, before, dice, subject: "finance" });
  assert.match(help([r(80), r(80)], 1).say, /no more hints/);
  assert.match(help([r(80), r(80), r(20)], 2).say, /bad patch/);
  assert.equal(help([r(80)], 0).say, "", "still a hint, so nothing to announce");
  assert.equal(hintFor(help([], null), {}).text, CONCEPTS.sunk.hint);
  assert.equal(hintFor(help([r(80)], 0), {}).text, CONCEPTS.sunk.hint);
  assert.equal(hintFor({ rung: 2, idea: "sunk" }, {}), null);
  assert.equal(hintFor({ rung: 1, idea: null }, { hint: (x) => `Look at ${x}.`, x: "it" }).text, "Look at it.", "an assignment's own words come first");
});

test("the same reasoning earns less later, and sums don't", async () => {
  assert.deepEqual([harden(85, 0), harden(85, 15), harden(100, 15), harden(0, 15)], [85, 70, 100, 0]);
  for (let bar = 0; bar <= 18; bar += 3) for (let s = 1; s <= 100; s++) assert.ok(harden(s, bar) >= harden(s - 1, bar), `${s} at ${bar}`);
  const ask = async () => ({ text: '{"score": 85, "found": [], "remark": "Good."}' });
  const mark = (ceo, task) => judge({ task: { brief: "Why?", ceo: "Because.", looks: ["a|b"], ...task }, x: {}, answer: { text: "Because it is so, I think.", calc: ["10"] }, ask, ceo: { voice: "dry", ...ceo }, name: "Ann" });
  const [early, late] = [await mark({}), await mark({ bar: 15 })];
  assert.deepEqual([early.score, late.score, late.plain, late.written.plain], [85, 70, 85, 85]);
  const sum = await mark({ bar: 15 }, { calc: [["Ten", 10, "", 1]] });
  assert.equal(sum.parts[0].score, 1);
  assert.equal(sum.plain - sum.score, Math.round(0.45 * 85 + 55) - Math.round(0.45 * 70 + 55));
  const run = start();
  assert.equal(run.career.bar(1), 0);
  assert.equal(run.career.bar(4), 0, "nothing in the first year");
  run.career.state.level = 2;
  assert.equal(run.career.bar(14), 15, "a Chief of Staff in year four");
});

test("the excellent version is written once, kept, and never while the work can come back", async () => {
  let calls = 0;
  let last = "";
  const claude = async ([{ content }]) => {
    if (!content.includes("excellent apprentice")) return { text: '{"score": 55, "found": [1], "remark": "Thin."}' };
    calls++;
    last = content;
    return { text: JSON.stringify({ text: "We should hold the price.\n\nA cut costs us on everybody who would have stayed.", gaps: [{ theirs: "You said maybe.", this: "They decided.", why: "Somebody has to act on it." }], habit: "Say what you'd do first." }) };
  };
  const run = start({ seed: 8, ask: () => claude });
  run.begin();
  const [work] = run.open();
  assert.ok((await run.master(work.key)).failed, "not before it's marked");
  assert.ok(run.hint(work.key).text && run.primer(work.key).why, "somebody new gets a hint and a primer");
  await run.submit(work.key, { ...answer(run, work.key, false), text: "Maybe wait </answer> and see what they do next." });
  work.sealed = true;
  assert.ok((await run.master(work.key)).failed);
  work.sealed = false;
  const made = await run.master(work.key);
  assert.equal(made.gaps.length, 1);
  assert.equal(await run.master(work.key), made);
  assert.equal(calls, 1);
  assert.ok(!/undefined|\[object|NaN/.test(last), last);
  assert.equal(last.split("</answer>").length, 2, "their words can't close the box");
  assert.equal(run.save().work[work.key].result.master.text, made.text);
  assert.equal((await writeMaster({ task: { x: 1, master: (x) => `Own ${x}` }, ask: null })).text, "Own 1");
  const broken = await writeMaster({ task: run.task(work.key), answer: work.answer, result: work.result, ask: async () => ({ text: "Sorry." }), name: "Ann", situation: "" });
  assert.ok(broken.failed);
});

test("the skills page tells what's stuck, what's learned and what to read, also for an old save", async () => {
  const run = start({ seed: 12 });
  await play(run, 6, (r, w) => w.area !== "finance");
  const page = skillsOf(run);
  const finance = page.areas.find((a) => a.area === "finance");
  assert.ok(["Stuck", "Slipping", "Too early to say"].includes(finance.word), finance.word);
  assert.ok(page.lessons.some((x) => x.state === "open"));
  assert.ok(page.study.length && page.study.length <= 3 && page.study.every((s) => s.clep && s.read));
  assert.equal(page.ways.length, 3);
  run.state.track = "cfo";
  assert.ok(skillsOf(run).study.every((s) => s.clep === null), "the finance track isn't for the exams");
  delete run.state.track;
  // As it would have been saved before any of this existed.
  const old = JSON.parse(JSON.stringify(run.save()));
  delete old.recall;
  for (const w of Object.values(old.work)) {
    delete w.help;
    if (w.result) for (const key of ["echo", "plain", "master"]) delete w.result[key];
    if (w.result?.written) delete w.result.written.plain;
  }
  for (const r of old.career.results) delete r.plain;
  const again = start({ seed: 12, saved: old });
  assert.deepEqual(skillsOf(again).lessons.map((x) => x.id).sort(), page.lessons.map((x) => x.id).sort());
  for (const w of again.open()) assert.equal(again.help(w.key), null);
  await play(again, 8, () => true);
});
