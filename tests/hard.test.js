// Hard conversations, the analyst, sureness, board preparation, conflicting figures and the
// second look at a decision, all by rule: no Claude here.
const test = require("node:test");
const assert = require("node:assert/strict");
require("../assets/ledger.js");
require("../assets/detail.js");
for (const name of ["rng", "ledger", "relations", "repute", "people", "nature", "company", "ceo", "judge", "career", "knowledge", "knowhow", "meetings", "journal", "buzz", "pace", "pacing", "turnover", "happenings", "disaster", "orgplan", "zip", "papers", "workbooks", "reports", "google", "files", "confidence", "analyst", "hard", "trail", "trouble", "negotiation", "parley", "blindspot", "chairing", "lessons", "sitdown", "crisis", "sidelined", "reading", "numbers", "podium", "followup", "ownwords", "recall", "mentoring", "master", "skills", "tells", "routines", "smalltalk", "almanac", "library/friction", "library/lapses", "library/tokens", "library/occasions", "intent", "waiting", "interruptions", "clashes", "lapses", "tokens", "offices", "occasions", "ambitions", "aftermath", "dealings", "inbox", "outside", "exit", "run", "vantage", "oracle", "replay"]) require(`../src/${name}.js`);
for (const name of ["odds", "turnover", "happenings", "disaster", "world", "story-winner", "story-plodder", "story-bear", "finance", "people", "strategy", "operations", "assistance", "paperwork", "disputes", "cases", "numbers", "board", "tempers", "hard", "trouble", "flaws", "agendas", "surprises", "negotiations", "glossary", "intrigue", "crises", "sidelining", "capstones", "undercurrents", "ambitions", "inbox", "outside", "finance-outside", "trade", "trades", "concepts", "mannerisms", "routines", "lives"]) require(`../src/library/${name}.js`);
const { createRun, createPeople, createCompany, createRandom, seedFrom, HARD, TEMPERS, LIBRARY, BOARD, boardQuestions, boardAsks, createDice, createOracle, replayParts, weighHunch, temperOf } = globalThis;

const { drama } = require("./play.js");

const bad = /undefined|NaN|null|\[object|Infinity/;
const PROSE = "Because the cash runs out first, and the cost of waiting is higher than the risk. On the other hand we could be wrong.";
function start(seed = 5, outlook = "bull", saved = null) {
  const company = createCompany();
  company.open({ role: "apprentice", mentor: "ceo", outlook });
  const crew = createPeople(createRandom(seedFrom(seed, "crew")));
  const run = createRun({ seed, crew, company, ask: () => null, saved });
  if (!saved) run.begin();
  return run;
}
/** To the first of a month, doing everything well. */
async function until(run, month) {
  while (run.state.month < month) {
    for (const w of run.open()) {
      const t = run.task(w.key);
      await run.submit(w.key, { calc: (t.calc ?? []).map((c) => String(c[1])), pick: t.pick?.findIndex((p) => p[1] === 3), text: PROSE });
    }
    await drama(run);
    const { meeting } = run.endMonth();
    if (meeting) {
      await run.speak(run.meeting(), PROSE);
      await run.closeQuarter();
    }
    if (!run.goOn()) return;
  }
}
function stage(run, id, role) {
  run.state.hard.list.push({ id, n: run.quarter(), m: run.state.month, role, status: "later" });
  run.hard.open(run.state.month);
  return run.hard.list.at(-1);
}
const words = (value) => JSON.stringify(value);

test("every hard conversation can be sat through and led, and reads as English", async () => {
  for (const h of HARD) {
    const run = start(11 + HARD.indexOf(h));
    await until(run, 4);
    for (const role of ["sit", "lead"].filter((r) => r === "sit" || h.lead)) {
      const item = stage(run, h.id, role);
      if (item.status === "dropped") continue;
      const brief = run.hard.brief(item);
      assert.doesNotMatch(words(brief).replace(/"helper":null/, ""), bad, h.id);
      assert.ok(brief.present.includes(item.who) && brief.present.every((who) => run.person(who)), h.id);
      let out;
      if (role === "sit") {
        const scene = await run.hard.watch(item);
        assert.doesNotMatch(words(scene), bad, h.id);
        out = await run.hard.aside(item, "I'm sorry. This is hard, and it isn't mine to change.");
        assert.ok(out.score >= 65, `${h.id}: a short, decent answer gets ${out.score}`);
      } else {
        run.hard.begin(item);
        let now = {};
        for (const text of ["I've got bad news. The decision is final, and I'm sorry: we're letting you go, or it's a no, or we can't.", "I hear you.", "It won't change.", "I understand.", "You'll have it in writing today.", "Yes.", "Thank you for coming."]) {
          now = await run.hard.reply(item, text);
          assert.doesNotMatch(now.text, bad, h.id);
          if (now.done) break;
        }
        assert.ok(now.done, `${h.id} comes to an end`);
        out = await run.hard.close(item);
        assert.ok(out.score > 40, `${h.id}: ${out.score}`);
      }
      assert.doesNotMatch(words({ ...out, failed: 0 }), bad, h.id);
      assert.equal(item.status, "done");
    }
  }
});

test("an unkind word costs, silence costs little, and a botched talk gets about", async () => {
  const run = start(3);
  await until(run, 4);
  const item = stage(run, "passed-over", "lead");
  run.hard.begin(item);
  await run.hard.reply(item, "Get over it.");
  const out = await run.hard.close(item);
  assert.ok(out.score <= 30);
  assert.ok(run.buzz.going().some((t) => t.key === "hard-passed-over" && t.you && t.about.includes(item.who)));
  const quiet = stage(run, "project-dies", "sit");
  await run.hard.watch(quiet);
  assert.ok((await run.hard.aside(quiet, "")).silent);
});

test("closing the game in the middle of a hard conversation doesn't start it again", async () => {
  const run = start(6);
  await until(run, 5);
  const item = stage(run, "not-good-enough", "lead");
  run.hard.begin(item);
  assert.ok(!run.hard.begun(item));
  const said = await run.hard.reply(item, "Get over it.");
  const again = start(6, "bull", JSON.parse(JSON.stringify(run.save())));
  const same = again.hard.list.find((x) => x.id === item.id && x.status === "waiting");
  assert.ok(again.hard.begun(same));
  assert.equal((await again.hard.resume(same)).text, said.text);
  // Closed before they'd answered: the player's words stand, and are answered once.
  same.lines.push({ who: "you", text: "I mean it." });
  assert.ok((await again.hard.resume(same)).text);
  assert.equal(same.lines.filter((l) => l.who === "you").length, 2);
  assert.ok((await again.hard.close(same)).score <= 30);
  assert.ok(!again.hard.begun(same));
});

test("whoever is let go is gone the month after, and a save keeps all of it", async () => {
  const run = start(8);
  await until(run, 5);
  const item = stage(run, "not-good-enough", "sit");
  await run.hard.watch(item);
  await run.hard.aside(item, "I'm sorry.");
  const again = start(8, "bull", JSON.parse(JSON.stringify(run.save())));
  assert.deepEqual(again.hard.list, run.hard.list);
  await until(run, 6);
  assert.notEqual(run.person(item.who).name, item.name);
});

test("hard conversations are irregular, seldom, and never lead off the career", async () => {
  const counts = [];
  for (const seed of [1, 2, 3, 4, 5, 6]) {
    const run = start(seed, ["bull", "base", "bear"][seed % 3]);
    await until(run, 99);
    const { list } = run.hard;
    counts.push(list.length);
    assert.ok(list.length <= 10 && list.every((item) => item.n > 1), `${list.length}`);
    assert.equal(new Set(list.map((item) => item.id)).size, list.length);
  }
  const average = counts.reduce((a, b) => a + b, 0) / counts.length;
  assert.ok(average > 3 && average < 9, `${average}`);
});

test("temper follows character", () => {
  const person = (traits) => ({ traits: { beauty: 50, competence: 50, gossip: 50, integrity: 50, extraversion: 50, agreeableness: 50, neuroticism: 50, openness: 50, conscientiousness: 50, ...traits } });
  const share = (p, id) => Array.from({ length: 300 }, (_, k) => temperOf(p, createDice(createRandom(k + 1))).id === id).filter(Boolean).length / 300;
  const wild = person({ neuroticism: 90, agreeableness: 10, conscientiousness: 12 });
  const careful = person({ neuroticism: 90, agreeableness: 35, conscientiousness: 92 });
  assert.ok(share(wild, "wild") > share(careful, "wild") * 3 + 0);
  assert.ok(share(careful, "lawyer") > share(wild, "lawyer") * 2 + 0);
  assert.ok(TEMPERS.every((t) => t.learn && t.guide));
});

test("the analyst comes only with the Chief of Staff's job, and their mistakes are yours to catch", async () => {
  const run = start(21);
  await until(run, 5);
  assert.equal(run.analyst.me(), null);
  run.career.state.level = 2;
  await until(run, 6);
  assert.ok(run.analyst.me());
  let slipped = 0;
  let handed = 0;
  for (let m = 6; m < 40; m++) {
    const w = run.open().find((o) => run.analyst.mayTake(o.key).ok);
    if (w) {
      run.analyst.brief(w.key, "do this");
      await run.analyst.tick(500);
      const job = run.analyst.jobFor(w.key);
      assert.equal(job.status, "back");
      assert.doesNotMatch(words([job.draft.text, job.note, job.slips]), bad);
      slipped += job.slips.length > 0;
      handed++;
      run.analyst.take(w.key);
      const before = run.state.work[w.key];
      await run.submit(w.key, { calc: job.draft.calc, pick: job.draft.pick ?? undefined, rank: job.draft.rank, split: job.draft.split, spot: job.draft.spot, text: job.draft.text || PROSE });
      assert.equal(before.status, "done");
      assert.equal(run.analyst.jobFor(w.key).missed.length, job.slips.length, "nothing was mended, so everything was missed");
      assert.ok(run.analyst.feedback(w.key, "coach"));
    }
    await until(run, m + 1);
  }
  assert.ok(handed > 10 && slipped > 0 && slipped < handed, `${slipped} of ${handed}`);
});

test("sureness is worth having when it's right, and humility when nobody could know", () => {
  const points = (level, hit, murk) => weighHunch({ level, hit, murk }).points;
  assert.ok(points(95, 1, 0) > points(50, 1, 0), "sure and right, on a clear matter");
  assert.ok(points(95, 0, 0) < points(50, 0, 0), "sure and wrong");
  assert.ok(points(95, 1, 2) < points(60, 1, 2), "too sure of what nobody could know");
});

test("the board asks some of what was prepared for", async () => {
  const run = start(2);
  const c = run.ledger.facts(11);
  let hits = 0;
  for (let k = 1; k <= 60; k++) {
    const ids = boardQuestions(c, createDice(createRandom(k)));
    assert.equal(new Set(ids).size, 6);
    const asked = boardAsks(ids, c, createDice(createRandom(k + 99)));
    assert.equal(asked.length, 3);
    assert.ok(asked.every((id) => ids.includes(id) && BOARD.some((q) => q.id === id)));
    hits += asked.length;
  }
  assert.equal(hits, 180);
  await until(run, 11);
  const w = run.open().find((o) => o.kind === "board");
  assert.equal(run.task(w.key).board.length, 6);
});

test("two departments never quarrel over figures twice in a quarter", async () => {
  const run = start(4);
  await until(run, 58);
  const quarrels = {};
  for (const w of run.finished()) {
    const t = run.task(w.key);
    if (t.dispute) quarrels[Math.ceil(w.given / 3)] = (quarrels[Math.ceil(w.given / 3)] ?? 0) + 1;
  }
  assert.ok(Object.keys(quarrels).length > 2);
  assert.ok(Object.values(quarrels).every((n) => n === 1));
  assert.ok(LIBRARY.filter((t) => t.dispute).every((t) => t.clues.length));
});

test("a decision can be argued again from the other side", async () => {
  const run = start(6);
  await until(run, 20);
  const [w] = replayParts.again(run);
  const t = run.task(w.key);
  const rival = replayParts.rivalOf(t, w.answer.pick);
  assert.notEqual(rival[0], t.pick[w.answer.pick][0]);
  const answer = await createOracle({ ask: () => null }).judge(run, { kind: "replay", item: { work: w, mine: t.pick[w.answer.pick][0], rival, text: PROSE } });
  assert.ok(answer.verdict.includes(rival[2]));
  assert.doesNotMatch(words(answer), bad);
});
